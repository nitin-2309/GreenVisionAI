const CleanupTask = require("../models/cleanupTask");
const cloudinary = require("../utils/cloudinary.js");

const Report = require("../models/Report");
const {analyzeCleanup} = require("../services/VisionService");
const sendEmail = require("../utils/sendEmail");
const cleanupTaskAssignedTemplate = require("../templates/cleanupTaskAssignedTemplate");
const cleanupTaskCompletedTemplate = require("../templates/cleanupTaskCompletedTemplate");
const cleanupTaskStatusTemplate = require("../templates/cleanupTaskStatusTemplate");
const {createNotification, notifyUsersByRole, sendNotificationEmailForUser} = require("../services/notificationService");

const updateReportStatus = async (req, res) => {
    try {
        const {status} = req.body;
        const {id} = req.params;

        const report = await Report.findByIdAndUpdate(id, {status}, {new: true});

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Report status updated successfully",
            report,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Failed to update report status",
        });
    }
};
const createCleanupTask = async (req, res) => {
    try {
        const {report, reward, guideline, deadline} = req.body;
        if (!report || reward === undefined || !guideline || !deadline) {
            return res.status(400).json({
                success: false,
                message: "Report , reward , guideline and deadline not provided",
            });
        }
        const existingReport = await Report.findById(report);
        if (!existingReport) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }
        const existingTask = await CleanupTask.findOne({report});

        if (existingTask) {
            return res.status(409).json({
                success: false,
                message: "A cleanup task already exists for this report.",
                existingTask,
            });
        }

        if (existingReport.status !== "Approved") {
            return res.status(400).json({
                success: false,
                message: "Only approved reports can be assigned for cleanup",
            });
        }
        const cleanupTask = await CleanupTask.create({
            report,
            createdBy: req.user.id,
            reward: {
                amount: reward.amount,
            },
            guideline,
            deadline,
            status: "Available",
            volunteer: null,
        });
        try {
            const io = req.app.get("io");
            if (existingReport.userId) {
                const taskCreatedTitle = "Cleanup Task Created";
                const taskCreatedMessage = `A cleanup task has been created for your report at ${existingReport.location?.address || "your reported location"}.`;
                await createNotification(io, {
                    recipient: existingReport.userId,
                    sender: req.user?.id || null,
                    type: "CLEANUP_TASK_CREATED",
                    title: taskCreatedTitle,
                    message: taskCreatedMessage,
                    relatedEntity: {
                        entityType: "Report",
                        entityId: existingReport._id,
                    },
                });
                await sendNotificationEmailForUser(existingReport.userId, {
                    type: "CLEANUP_TASK_CREATED",
                    title: taskCreatedTitle,
                    message: taskCreatedMessage,
                    actionUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/my-reports` : "",
                    actionText: "View Report Status",
                });
            }
        } catch (notificationError) {
            console.error("Create cleanup task notification failed:", notificationError.message);
        }
        return res.status(201).json({
            success: true,
            message: "Cleanup Task is created in mongoDb",
            cleanupTask,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getCleanuptasks = async (req, res) => {
    try {
        const cleanupTasks = await CleanupTask.find()
        .populate({
            path: "report",
            select: "imageUrl description location priority status aiAnalysis",
        })
        .populate({
            path: "volunteer",
            select: "name email",
        })
        .sort({
            createdAt: -1,
        });
        return res.status(200).json({
            success: true,
            count: cleanupTasks.length,
            cleanupTasks,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getLandingPageTasks = async (req, res) => {
    try {
        // Allow a maximum of 6 tasks on the landing page
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 3, 1), 6);

        const cleanupTasks = await CleanupTask.find({
            status: "Available",
        })
        .populate({
            path: "report",
            select: "description location priority imageUrl aiAnalysis",
        })
        .sort({createdAt: -1})
        .limit(limit)
        .lean();

        // Exclude tasks whose associated reports no longer exist
        const validTasks = cleanupTasks.filter((task) => task.report);

        return res.status(200).json({
            success: true,
            count: validTasks.length,
            cleanupTasks: validTasks,
        });
    } catch (error) {
        console.error("Landing Page Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch landing page tasks",
        });
    }
};
const getCleanupTaskById = async (req, res) => {
    try {
        const {id} = req.params;
        const cleanupTask = await CleanupTask.findById(id)
        .populate({path: "report", select: "images description"})
        .populate({
            path: "volunteer",
            select: "name email",
        });
        if (!cleanupTask) {
            return res.status(400).json({
                success: false,
                message: "Cleanup task not found",
            });
        }
        return res.status(200).json({
            success: true,
            cleanupTask,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const updateCleanupTask = async (req, res) => {
    try {
        const {id} = req.params;
        const {reward, guideline, deadline, status} = req.body;
        const cleanupTask = await CleanupTask.findById(id);
        if (!cleanupTask) {
            return res.status(404).json({
                success: false,
                message: "not found",
            });
        }
        if (reward !== undefined) {
            cleanupTask.reward.amount = reward;
        }
        if (guideline !== undefined) {
            cleanupTask.guideline = guideline;
        }
        if (deadline !== undefined) {
            cleanupTask.deadline = deadline;
        }
        if (status !== undefined) {
            cleanupTask.status = status;
        }
        const updatedTask = await cleanupTask.save();
        return res.status(200).json({
            success: true,
            message: "cleanup task updated successfully",
            cleanupTask: updatedTask,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteCleanupTask = async (req, res) => {
    try {
        const {id} = req.params;
        const cleanupTask = await CleanupTask.findById(id);
        if (!cleanupTask) {
            return res.status(404).json({
                success: false,
                message: "Cleanup task not found",
            });
        }
        await CleanupTask.findByIdAndDelete(id);
        return res.status(200).json({
            success: true,
            message: "cleanup task successfully deleted",
        });
    } catch (error) {
        console.lof(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const mongoose = require("mongoose");
const User = require("../models/User");
const acceptCleanupTask = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const {id} = req.params;
        const userId = req.user.id;

        let acceptedTaskId = null;

        await session.withTransaction(async () => {
            // 1. Find logged-in user
            const user = await User.findById(userId).session(session);

            if (!user) {
                throw new Error("USER_NOT_FOUND");
            }

            // 2. Find cleanup task
            const existingTask = await CleanupTask.findById(id).session(session);

            if (!existingTask) {
                throw new Error("TASK_NOT_FOUND");
            }

            if (existingTask.status !== "Available") {
                throw new Error("TASK_NOT_AVAILABLE");
            }

            // 3. Check maximum five active tasks
            const activeStatuses = ["Assigned", "In-Progress", "Completion-Submitted", "Under-Review"];

            const activeTaskCount = await CleanupTask.countDocuments({
                volunteer: userId,
                status: {$in: activeStatuses},
            }).session(session);

            if (activeTaskCount >= 5) {
                throw new Error("TASK_LIMIT_REACHED");
            }

            // 4. Find associated report
            const report = await Report.findById(existingTask.report).session(session);

            if (!report) {
                throw new Error("REPORT_NOT_FOUND");
            }

            // 5. Prevent accepting own report
            if (userId.toString() === report.userId.toString()) {
                throw new Error("OWN_REPORT");
            }

            const cleanupTask = await CleanupTask.findOneAndUpdate(
                {
                    _id: id,
                    status: "Available",
                    volunteer: null,
                },
                {
                    $set: {
                        volunteer: userId,
                        status: "Assigned",
                    },
                },
                {
                    new: true,
                    session,
                    runValidators: true,
                }
            );

            if (!cleanupTask) {
                throw new Error("TASK_ALREADY_ACCEPTED");
            }

            if (!user.volunteerProfile) {
                user.volunteerProfile = {
                    points: 0,
                    tasksAccepted: 1,
                    completionPercentage: 0,
                    totalReportsWorked: 0,
                    rewardsRedeemed: 0,
                    totalPointsEarned: 0,
                    currentTask: null,
                    status: "Working",
                };
            } else {
                user.volunteerProfile.tasksAccepted = (user.volunteerProfile.tasksAccepted || 0) + 1;

                user.volunteerProfile.status = "Working";

                // Keep null because multiple active tasks are supported.
                user.volunteerProfile.currentTask = null;
            }

            await user.save({session});

            acceptedTaskId = cleanupTask._id;
        });

        // 8. Return task with populated volunteer details
        const cleanupTask = await CleanupTask.findById(acceptedTaskId).populate({
            path: "volunteer",
            select: "name profilePicture",
        });
        try {
            const volunteer = await User.findById(req.user.id);
            const report = await Report.findById(cleanupTask.report);
            const {subject, html} = cleanupTaskAssignedTemplate({
                volunteerName: volunteer.name,
                taskId: cleanupTask._id,
                taskTitle: report?.description || "Cleanup Task",
                wasteType: report?.aiAnalysis?.wasteType,
                location: report?.location?.address,
                description: cleanupTask.guideline,
                priority: report?.priority,
                scheduledDate: cleanupTask.deadline,
                dashboardUrl: `${process.env.FRONTEND_URL}/volunteer`,
            });

            await sendEmail(volunteer.email, subject, html);
        } catch (emailError) {
            console.error("Cleanup task assignment email failed:", emailError.message);
        }
        try {
            const io = req.app.get("io");
            const reportDoc = await Report.findById(cleanupTask.report).select("userId location description");
            await createNotification(io, {
                recipient: req.user.id,
                sender: req.user.id,
                type: "TASK_ACCEPTED",
                title: "Cleanup Task Accepted",
                message: `You accepted the cleanup task at ${reportDoc?.location?.address || "the reported location"}.`,
                relatedEntity: {
                    entityType: "CleanupTask",
                    entityId: cleanupTask._id,
                },
            });
            if (reportDoc?.userId) {
                const citizenTitle = "Volunteer Assigned to Your Report";
                const citizenMessage = `A volunteer has accepted the cleanup task for your report at ${reportDoc.location?.address || "your location"}.`;
                await createNotification(io, {
                    recipient: reportDoc.userId,
                    sender: req.user.id,
                    type: "TASK_ACCEPTED",
                    title: citizenTitle,
                    message: citizenMessage,
                    relatedEntity: {
                        entityType: "Report",
                        entityId: reportDoc._id,
                    },
                });
                await sendNotificationEmailForUser(reportDoc.userId, {
                    type: "TASK_ACCEPTED",
                    title: citizenTitle,
                    message: citizenMessage,
                    actionUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/my-reports` : "",
                    actionText: "Track Cleanup Progress",
                });
            }
            await notifyUsersByRole(io, "government", {
                sender: req.user.id,
                type: "TASK_ACCEPTED",
                title: "Cleanup Task Accepted",
                message: `A volunteer accepted cleanup task at ${reportDoc?.location?.address || "reported location"}.`,
                relatedEntity: {
                    entityType: "CleanupTask",
                    entityId: cleanupTask._id,
                },
            });
        } catch (notificationError) {
            console.error("Accept cleanup task notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "Cleanup task accepted successfully",
            cleanupTask,
        });
    } catch (error) {
        console.error("Accept Cleanup Task Error:", error);

        const errors = {
            USER_NOT_FOUND: [404, "User not found"],
            TASK_NOT_FOUND: [404, "Cleanup task not found"],
            TASK_NOT_AVAILABLE: [400, "This cleanup task is no longer available"],
            TASK_LIMIT_REACHED: [400, "You can accept a maximum of 5 active cleanup tasks."],
            REPORT_NOT_FOUND: [404, "Associated report not found"],
            OWN_REPORT: [403, "You cannot volunteer for a report you created."],
            TASK_ALREADY_ACCEPTED: [409, "This cleanup task has already been accepted."],
        };

        const [statusCode, message] = errors[error.message] || [500, "Failed to accept cleanup task"];

        return res.status(statusCode).json({
            success: false,
            message,
            ...(statusCode === 500 && {error: error.message}),
        });
    } finally {
        await session.endSession();
    }
};
const startCleanupTask = async (req, res) => {
    try {
        const {id} = req.params;
        const cleanupTask = await CleanupTask.findById(id);
        if (!cleanupTask) {
            return res.status(404).json({
                success: false,
                message: "Cleanup task not found",
            });
        }
        console.log("cleanupTask.volunteer:", cleanupTask.volunteer);
        console.log("string cleanupTask.volunteer:", cleanupTask.volunteer?.toString());
        console.log("req.user.id:", req.user.id);
        if (!cleanupTask.volunteer || cleanupTask.volunteer.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned this task",
            });
        }
        if (cleanupTask.status !== "Assigned") {
            return res.status(400).json({
                success: false,
                message: "Only an assigned task can be started",
            });
        }
        cleanupTask.status = "In-Progress";
        await cleanupTask.save();
        return res.status(200).json({
            success: true,
            message: "cleanupTask is now in progress",
            cleanupTask,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message,
            status: false,
        });
    }
};

const submitCleanupCompletion = async (req, res) => {
    let uploadedAfterImagePublicId = null;

    try {
        const {id} = req.params;
        const {description, latitude, longitude} = req.body;

        // 1. Validate description
        if (!description || !description.trim()) {
            return res.status(400).json({
                success: false,
                message: "Completion description is required",
            });
        }

        // 2. Get after image uploaded by volunteer
        const afterImage = req.files?.afterImage?.[0];

        if (!afterImage) {
            return res.status(400).json({
                success: false,
                message: "After-cleanup image is required",
            });
        }

        // 3. Find cleanup task
        const cleanupTask = await CleanupTask.findById(id);

        if (!cleanupTask) {
            return res.status(404).json({
                success: false,
                message: "Cleanup task not found",
            });
        }

        // 4. Verify volunteer assignment
        if (!cleanupTask.volunteer || cleanupTask.volunteer.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned this task",
            });
        }

        // 5. Verify task status
        if (cleanupTask.status !== "In-Progress") {
            return res.status(400).json({
                success: false,
                message: "Only in-progress tasks can be completed",
            });
        }

        // 6. Fetch original report
        const report = await Report.findById(cleanupTask.report);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Original report not found",
            });
        }

        // 7. Get original report image
        const beforeImage = report.imageUrl;
        const beforeImagePublicId = report.imagePublicId;

        if (!beforeImage) {
            return res.status(400).json({
                success: false,
                message: "Original report image not found",
            });
        }

        // 8. Upload volunteer's after image to Cloudinary
        const afterImageUploaded = await cloudinary.uploader.upload(afterImage.path, {
            folder: "greenvision/cleanup-completions",
            resource_type: "image",
        });

        uploadedAfterImagePublicId = afterImageUploaded.public_id;

        const afterImageUrl = afterImageUploaded.secure_url;
        const afterImagePublicId = afterImageUploaded.public_id;

        // 9. Run AI cleanup verification
        const aiResult = await analyzeCleanup({
            beforeImage,
            afterImage: afterImageUrl,
            description: description.trim(),
            analysis: report.aiAnalysis,
        });

        if (!aiResult || typeof aiResult.verified !== "boolean") {
            throw new Error("Invalid AI verification response");
        }

        // 10. Prepare AI verification data
        const aiVerification = {
            verified: aiResult.verified,
            confidence: aiResult.confidence,
            cleanupQuality: aiResult.cleanupQuality,
            sameLocation: aiResult.sameLocation,
            wasteReduced: aiResult.wasteReduced,
            remainingWaste: aiResult.remainingWaste,
            evidenceMatchesDescription: aiResult.evidenceMatchesDescription,
            summary: aiResult.summary,
            recommendation: aiResult.recommendation,
            verifiedAt: aiResult.verifiedAt || new Date(),
        };

        // 11. Save completion evidence
        cleanupTask.completion.beforeImageUrl = beforeImage;
        cleanupTask.completion.beforeImagePublicId = beforeImagePublicId || null;

        cleanupTask.completion.afterImageUrl = afterImageUrl;
        cleanupTask.completion.afterImagePublicId = afterImagePublicId;

        cleanupTask.completion.description = description.trim();

        cleanupTask.completion.latitude = latitude !== undefined && latitude !== "" ? Number(latitude) : null;

        cleanupTask.completion.longitude = longitude !== undefined && longitude !== "" ? Number(longitude) : null;

        cleanupTask.completion.submittedAt = new Date();

        // 12. Save AI verification
        cleanupTask.completion.aiVerification = aiVerification;

        // 13. Update task status
        cleanupTask.status = "Completion-Submitted";

        await cleanupTask.save();
        console.log("cleanup taskl submisison is going on");
        // 17. Send cleanup task status update email to the citizen
        try {
            const citizen = await User.findById(report.userId);

            if (citizen?.email) {
                const {subject, html} = cleanupTaskStatusTemplate({
                    recipientName: citizen.name,
                    taskId: cleanupTask._id,
                    taskTitle: cleanupTask.title || "Cleanup Task",
                    oldStatus: "In-Progress",
                    newStatus: "Completion-Submitted",
                    location: report.location?.address || "Location unavailable",
                    message:
                        aiVerification.summary ||
                        "The volunteer has submitted cleanup completion evidence. The submission is now awaiting review.",
                    updatedAt: cleanupTask.completion.submittedAt,
                    dashboardUrl: `${process.env.FRONTEND_URL}/my-reports`,
                });

                await sendEmail(citizen.email, subject, html);

                console.log("Cleanup task status email sent successfully:", citizen.email);
            } else {
                console.log("Citizen email not found. Email notification skipped.");
            }
        } catch (emailError) {
            console.error("Cleanup task status email failed:", emailError.message);
        }
        try {
            const io = req.app.get("io");
            if (report.userId) {
                await createNotification(io, {
                    recipient: report.userId,
                    sender: req.user.id,
                    type: "CLEANUP_SUBMITTED",
                    title: "Cleanup Evidence Submitted",
                    message: `A volunteer submitted cleanup completion evidence for your report at ${report.location?.address || "your location"}.`,
                    relatedEntity: {
                        entityType: "Report",
                        entityId: report._id,
                    },
                });
            }
            await notifyUsersByRole(io, "government", {
                sender: req.user.id,
                type: "CLEANUP_SUBMITTED",
                title: "Cleanup Completion Submitted",
                message: `Cleanup completion evidence was submitted for ${report.location?.address || "a reported location"} and is awaiting review.`,
                relatedEntity: {
                    entityType: "CleanupTask",
                    entityId: cleanupTask._id,
                },
            });
        } catch (notificationError) {
            console.error("Submit cleanup completion notification failed:", notificationError.message);
        }
        // 14. Fetch volunteer
        const volunteer = await User.findById(req.user.id);

        if (!volunteer || !volunteer.volunteerProfile) {
            throw new Error("Volunteer profile not found");
        }

        // 15. Check whether another active task exists
        const anotherActiveTask = await CleanupTask.findOne({
            volunteer: req.user.id,
            status: {
                $nin: ["Completion-Submitted", "Under-Review", "Completed", "Rejected", "Cancelled"],
            },
            _id: {$ne: cleanupTask._id},
        });

        // 16. Update volunteer status
        if (anotherActiveTask) {
            volunteer.volunteerProfile.status = "Working";
        } else {
            volunteer.volunteerProfile.status = "Under-Review";
        }

        await volunteer.save();

        // 17. Return response
        return res.status(200).json({
            success: true,
            message: "Cleanup completion submitted successfully",
            cleanupTask,
            volunteerStatus: volunteer.volunteerProfile.status,
        });
    } catch (error) {
        console.error("Cleanup completion submission error:", error);

        // 18. Remove uploaded image if processing or saving fails
        if (uploadedAfterImagePublicId) {
            try {
                await cloudinary.uploader.destroy(uploadedAfterImagePublicId);
            } catch (cleanupError) {
                console.error("Failed to remove uploaded image:", cleanupError.message);
            }
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to submit cleanup completion",
        });
    }
};

const UnderReviewTask = async (req, res) => {
    try {
        const tasks = await CleanupTask.find({
            status: {$in: ["Completion-Submitted", "Under-Review"]},
        })
        .populate("report")
        .populate("volunteer", "name email profilePicture")
        .sort({"completion.submittedAt": -1});

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks,
        });
    } catch (error) {
        console.error("UnderReviewTask error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const completeCleanupTask = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const {id} = req.params;
        const {reason} = req.body;

        const officerId = req.user?.id || req.user?._id;

        if (!officerId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        let approvedTaskId = null;

        await session.withTransaction(async () => {
            // 1. Approve the cleanup task.
            // This condition prevents duplicate reward crediting.
            const task = await CleanupTask.findOneAndUpdate(
                {
                    _id: id,
                    status: {
                        $in: ["Completion-Submitted", "Under-Review"],
                    },
                },
                {
                    $set: {
                        status: "Completed",
                        "completion.reviewDecision": "Approved",
                        "completion.reviewReason": reason || null,
                        "completion.reviewedAt": new Date(),
                        "completion.reviewedBy": officerId,
                    },
                },
                {
                    new: true,
                    runValidators: true,
                    session,
                }
            );

            if (!task) {
                const error = new Error("Task not found or it has already been reviewed.");
                error.statusCode = 400;
                throw error;
            }

            approvedTaskId = task._id;

            // 2. Get assigned volunteer
            if (!task.volunteer) {
                const error = new Error("No volunteer is assigned to this task.");
                error.statusCode = 400;
                throw error;
            }

            const volunteer = await User.findById(task.volunteer).session(session);

            if (!volunteer || !volunteer.volunteerProfile) {
                const error = new Error("Volunteer profile not found.");
                error.statusCode = 404;
                throw error;
            }

            const profile = volunteer.volunteerProfile;

            // 3. Get cleanup task reward
            const rewardAmount = Number(task.reward?.amount);

            if (!Number.isFinite(rewardAmount) || rewardAmount < 0) {
                throw new Error("Invalid cleanup task reward.");
            }

            // 4. Add reward points
            profile.points = (profile.points || 0) + rewardAmount;

            profile.totalPointsEarned = (profile.totalPointsEarned || 0) + rewardAmount;

            // 5. Increment completed tasks
            profile.tasksCompleted = (profile.tasksCompleted || 0) + 1;

            // 6. Calculate completion percentage
            const tasksAccepted = profile.tasksAccepted || 0;

            profile.completionPercentage =
                tasksAccepted > 0 ? Math.min(100, Math.round((profile.tasksCompleted / tasksAccepted) * 100)) : 0;

            // 7. Find all other tasks belonging to this volunteer
            const otherTasks = await CleanupTask.find({
                volunteer: task.volunteer,
                _id: {$ne: task._id},
            })
            .select("_id status")
            .session(session);

            // 8. Check for another active task
            const activeTask = otherTasks.find((otherTask) => ["Assigned", "In-Progress"].includes(otherTask.status));

            // 9. Check for another task awaiting government review
            const pendingReviewTask = otherTasks.find((otherTask) =>
                ["Completion-Submitted", "Under-Review"].includes(otherTask.status)
            );

            // 10. Update volunteer status and current task
            if (activeTask) {
                profile.status = "Working";
                profile.currentTask = activeTask._id;
            } else if (pendingReviewTask) {
                profile.status = "Under-Review";
                profile.currentTask = null;
            } else {
                profile.status = "Available";
                profile.currentTask = null;
            }

            // 11. Save volunteer profile
            await volunteer.save({session});
        });

        // 12. Fetch updated task with populated details
        const updatedTask = await CleanupTask.findById(approvedTaskId)
        .populate("report")
        .populate("volunteer", "name email volunteerProfile")
        .populate("completion.reviewedBy", "name email");
        try {
            const {subject, html} = cleanupTaskCompletedTemplate({
                recipientName: updatedTask.volunteer?.name,
                taskId: updatedTask._id,
                taskTitle: updatedTask.report?.description || "Cleanup Task",
                wasteType: updatedTask.report?.aiAnalysis?.wasteType,
                location: updatedTask.report?.location?.address,
                completedAt: updatedTask.completion?.reviewedAt || new Date(),
                completionSummary: updatedTask.completion?.description,
                volunteerName: updatedTask.volunteer?.name,
                dashboardUrl: `${process.env.FRONTEND_URL}/volunteer`,
            });

            await sendEmail(updatedTask.volunteer.email, subject, html);
        } catch (emailError) {
            console.error("Cleanup completion email failed:", emailError.message);
        }
        try {
            const io = req.app.get("io");
            if (updatedTask.volunteer?._id) {
                await createNotification(io, {
                    recipient: updatedTask.volunteer._id,
                    sender: req.user.id,
                    type: "REWARD_CREDITED",
                    title: "Cleanup Approved & Reward Credited",
                    message: `Your cleanup at ${updatedTask.report?.location?.address || "the reported location"} was approved! Points have been credited to your account.`,
                    relatedEntity: {
                        entityType: "Reward",
                        entityId: updatedTask._id,
                    },
                });
            }
            if (updatedTask.report?.userId) {
                const resolvedTitle = "Report Resolved";
                const resolvedMessage = `Great news! Your environmental report at ${updatedTask.report?.location?.address || "your location"} has been cleaned up and resolved.`;
                await createNotification(io, {
                    recipient: updatedTask.report.userId,
                    sender: req.user.id,
                    type: "REPORT_RESOLVED",
                    title: resolvedTitle,
                    message: resolvedMessage,
                    relatedEntity: {
                        entityType: "Report",
                        entityId: updatedTask.report._id,
                    },
                });
                await sendNotificationEmailForUser(updatedTask.report.userId, {
                    type: "REPORT_RESOLVED",
                    title: resolvedTitle,
                    message: resolvedMessage,
                    actionUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/my-reports` : "",
                    actionText: "View Resolved Report",
                });
            }
        } catch (notificationError) {
            console.error("Complete cleanup task notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "Cleanup task approved successfully.",
            task: updatedTask,
        });
    } catch (error) {
        console.error("completeCleanupTask error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to approve cleanup task.",
        });
    } finally {
        await session.endSession();
    }
};

// Government officer sends the task for manual review.
const sendTaskForManualReview = async (req, res) => {
    try {
        const {id} = req.params;
        const {reason} = req.body;

        const task = await CleanupTask.findOneAndUpdate(
            {
                _id: id,
                status: "Completion-Submitted",
            },
            {
                $set: {
                    status: "Under-Review",
                },
            },
            {
                new: true,
                runValidators: true,
            }
        )
        .populate("report")
        .populate("volunteer", "name email");

        if (!task) {
            return res.status(400).json({
                success: false,
                message: "Task not found or it is no longer awaiting review.",
            });
        }
        try {
            if (task.volunteer?.email) {
                const {subject, html} = cleanupTaskStatusTemplate({
                    recipientName: task.volunteer.name,
                    taskId: task._id,
                    taskTitle: task.report?.description || "Cleanup Task",
                    oldStatus: "Completion-Submitted",
                    newStatus: "Under-Review",
                    location: task.report?.location?.address,
                    message: reason || "Your cleanup submission requires manual review.",
                    updatedAt: new Date(),
                    dashboardUrl: `${process.env.FRONTEND_URL}/volunteer`,
                });

                await sendEmail(task.volunteer.email, subject, html);
            }
        } catch (emailError) {
            console.error("Manual review email failed:", emailError.message);
        }
        try {
            const io = req.app.get("io");
            if (task.volunteer?._id) {
                await createNotification(io, {
                    recipient: task.volunteer._id,
                    sender: req.user.id,
                    type: "CLEANUP_UNDER_REVIEW",
                    title: "Cleanup Under Manual Review",
                    message: reason || "Your cleanup submission has been moved to manual review.",
                    relatedEntity: {
                        entityType: "CleanupTask",
                        entityId: task._id,
                    },
                });
            }
        } catch (notificationError) {
            console.error("Manual review notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: reason ? `Task moved to manual review: ${reason}` : "Task moved to manual review successfully.",
            task,
        });
    } catch (error) {
        console.error("sendTaskForManualReview error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Government officer rejects the submitted cleanup task.
const rejectCleanuptask = async (req, res) => {
    try {
        const {id} = req.params;
        const {reason} = req.body;

        if (!reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rejection reason.",
            });
        }

        const task = await CleanupTask.findOneAndUpdate(
            {
                _id: id,
                status: {$in: ["Completion-Submitted", "Under-Review"]},
            },
            {
                $set: {
                    status: "Rejected",
                    "completion.reviewReason": reason.trim(),
                    "completion.reviewedAt": new Date(),
                },
            },
            {
                new: true,
                runValidators: true,
            }
        )
        .populate("report")
        .populate("volunteer", "name email");
        try {
            const {subject, html} = cleanupTaskStatusTemplate({
                recipientName: task.volunteer?.name,
                taskId: task._id,
                taskTitle: task.report?.description || "Cleanup Task",
                oldStatus: "Under Review",
                newStatus: "Rejected",
                location: task.report?.location?.address,
                message: task.completion?.reviewReason || reason,
                updatedAt: new Date(),
                dashboardUrl: `${process.env.FRONTEND_URL}/volunteer`,
            });

            if (task.volunteer?.email) {
                await sendEmail(task.volunteer.email, subject, html);
            }
        } catch (emailError) {
            console.error("Cleanup rejection email failed:", emailError.message);
        }
        if (!task) {
            return res.status(400).json({
                success: false,
                message: "Task not found or it cannot be rejected in its current status.",
            });
        }
        try {
            const io = req.app.get("io");
            if (task.volunteer?._id) {
                await createNotification(io, {
                    recipient: task.volunteer._id,
                    sender: req.user.id,
                    type: "CLEANUP_REJECTED",
                    title: "Cleanup Submission Rejected",
                    message: `Your cleanup submission was rejected: ${task.completion?.reviewReason || reason}`,
                    relatedEntity: {
                        entityType: "CleanupTask",
                        entityId: task._id,
                    },
                });
            }
        } catch (notificationError) {
            console.error("Cleanup rejection notification failed:", notificationError.message);
        }

        return res.status(200).json({
            success: true,
            message: "Cleanup task rejected successfully.",
            task,
        });
    } catch (error) {
        console.error("rejectCleanuptask error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const releaseCleanupTask = async (req, res) => {
    try {
        const {id} = req.params;

        const cleanupTask = await CleanupTask.findById(id);

        if (!cleanupTask) {
            return res.status(404).json({
                success: false,
                message: "Cleanup task not found",
            });
        }
        console.log("cleanupTask.volunteer:", cleanupTask.volunteer);
        console.log("string cleanupTask.volunteer:", cleanupTask.volunteer?.toString());
        console.log("req.user.id:", req.user.id);
        // Only the assigned volunteer can release the task
        if (!cleanupTask.volunteer || cleanupTask.volunteer.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned this task",
            });
        }

        // Only assigned tasks can be released
        if (cleanupTask.status !== "Assigned") {
            return res.status(400).json({
                success: false,
                message: "Only accepted tasks can be released",
            });
        }

        cleanupTask.volunteer = null;
        cleanupTask.status = "Available";

        await cleanupTask.save();

        return res.status(200).json({
            success: true,
            message: "Task released successfully",
            cleanupTask,
        });
    } catch (error) {
        console.error("Release cleanup task error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const getGovernmentStats = async (req, res) => {
    try {
        // Get logged-in officer ID from authentication middleware
        const officerId = req.user.id;

        const [totalReports, reviewedReports, totalTasksPublished] = await Promise.all([
            Report.countDocuments({}),

            Report.countDocuments({
                status: {$ne: "Pending Review"},
                $or: [
                    {reviewedBy: officerId},
                    {approvedBy: officerId},
                    {escalatedBy: officerId},
                ],
            }),

            CleanupTask.countDocuments({
                createdBy: officerId,
            }),
        ]);

        return res.status(200).json({
            success: true,
            message: "Government statistics fetched successfully",

            stats: {
                totalReports,
                reviewedReports,
                totalReportsReviewed: reviewedReports,
                totalTasksPublished,
            },
        });
    } catch (error) {
        console.error("Government statistics error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch government statistics",
        });
    }
};
module.exports = {
    updateReportStatus,
    createCleanupTask,
    getCleanuptasks,
    getLandingPageTasks,
    getCleanupTaskById,
    updateCleanupTask,
    deleteCleanupTask,
    acceptCleanupTask,
    startCleanupTask,
    submitCleanupCompletion,
    UnderReviewTask,
    completeCleanupTask,
    rejectCleanuptask,
    releaseCleanupTask,
    sendTaskForManualReview,
    getGovernmentStats,
};
