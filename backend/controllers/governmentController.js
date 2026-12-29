const Report = require("../models/Report.js");
const User = require("../models/User.js");
const {createNotification, notifyUsersByRole, sendNotificationEmailForUser} = require("../services/notificationService.js");
const sendEmail = require("../utils/sendEmail");

const reportApprovedTemplate = require("../templates/reportApprovedTemplate");
const reportRejectedTemplate = require("../templates/reportRejectedTemplate");
const reportAssignedToOfficerTemplate = require("../templates/reportAssignedToOfficerTemplate");
const reportReassignedTemplate = require("../templates/reportReassignedTemplate");
const getAllGovReports = async (req, res) => {
    try {
        const reports = await Report.find();
        return res.status(200).json({
            success: true,
            message: "Reports fetched successfully.",
            data: reports,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error!",
        });
    }
};

const approveReport = async (req, res) => {
    try {
        const {id} = req.params;

        // 1. Find the report
        const report = await Report.findById(id).populate("userId", "name email");

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }

        // 2. Prevent duplicate approval
        if (report.status === "Approved") {
            return res.status(400).json({
                success: false,
                message: "Report already approved",
            });
        }

        // 3. Update report status
        report.status = "Approved";
        report.approvedBy = req.user.id;
        report.approvedAt = new Date();
        report.reviewedBy = req.user.id;
        report.reviewedAt = new Date();

        await report.save();
        try {
            if (report.userId?.email) {
                const {subject, html} = reportApprovedTemplate({
                    name: report.userId.name,
                    reportId: report._id,
                    wasteType: report.aiAnalysis?.wasteType,
                    location: report.location?.address,
                    approvedAt: report.approvedAt,
                    reportUrl: `${process.env.FRONTEND_URL}/my-reports`,
                });

                await sendEmail(report.userId.email, subject, html);
            }
        } catch (emailError) {
            console.error("Report approval email failed:", emailError.message);
        }
        console.log("Report approved successfully:", report._id);

        // 4. Create notification for the citizen
        try {
            const io = req.app.get("io");

            if (!io) {
                throw new Error("Socket.IO instance not found");
            }

            const notification = await createNotification(io, {
                recipient: report.userId,
                sender: req.user.id,
                type: "REPORT_APPROVED",
                title: "Report Approved",
                message: "Your environmental report has been approved.",
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });

            console.log("Notification saved successfully:", notification._id);
        } catch (notificationError) {
            console.error("Notification creation failed:", notificationError);
        }

        // 5. Return response
        return res.status(200).json({
            success: true,
            message: "Report approved successfully",
            data: report,
        });
    } catch (error) {
        console.error("Approve report error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const rejectReport = async (req, res) => {
    try {
        const {id} = req.params;
        const {reason} = req.body;
        const report = await Report.findById(id).populate("userId", "name email");
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }
        if (report.status === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Report already rejected!",
            });
        }
        report.status = "Rejected";
        report.rejectionReason = reason;
        report.reviewedBy = req.user.id;
        report.reviewedAt = new Date();
        await report.save();
        try {
            if (report.userId?.email && reason) {
                const {subject, html} = reportRejectedTemplate({
                    name: report.userId.name,
                    reportId: report._id,
                    wasteType: report.aiAnalysis?.wasteType,
                    location: report.location?.address,
                    rejectionReason: reason,
                    rejectedAt: new Date(),
                    reportUrl: `${process.env.FRONTEND_URL}/my-reports`,
                });
                console.log("email",report.userId.email);
                await sendEmail(report.userId.email, subject, html);
            }
        } catch (emailError) {
            console.error("Report rejection email failed:", emailError.message);
        }
        try {
            const io = req.app.get("io");
            await createNotification(io, {
                recipient: report.userId?._id || report.userId,
                sender: req.user.id,
                type: "REPORT_REJECTED",
                title: "Report Rejected",
                message: reason
                    ? `Your environmental report was rejected: ${reason}`
                    : "Your environmental report was rejected.",
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });
            if (!reason && report.userId) {
                await sendNotificationEmailForUser(report.userId, {
                    type: "REPORT_REJECTED",
                    title: "Report Rejected",
                    message: "Your environmental report was rejected.",
                    actionUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/my-reports` : "",
                    actionText: "View My Reports",
                });
            }
        } catch (notificationError) {
            console.error("Report rejection notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "report rejected successfully!",
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const assignPriority = async (req, res) => {
    try {
        const {id} = req.params;
        const {priority} = req.body;

        const allowedPriorities = ["Low", "Medium", "High", "Critical"];
        if (!allowedPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Allowed priorites are low, medium, high and critical. Please use accordingly!",
            });
        }
        const report = await Report.findById(id);
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }
        if (report.status === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Cant give priority to rejected reports!",
            });
        }
        report.priority = priority;
        await report.save();
        return res.status(200).json({
            success: true,
            message: "Priority assigned successfully!",
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error!",
        });
    }
};

const assignDeadline = async (req, res) => {
    try {
        const {id} = req.params;
        const {deadline} = req.body;
        if (!deadline) {
            return res.status(400).json({
                success: false,
                message: "Deadline is required!",
            });
        }
        const report = await Report.findById(id);
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }
        const deadlineDate = new Date(deadline);
        if (deadlineDate.getTime() <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Dadline date must be in future",
            });
        }

        if (Number.isNaN(deadlineDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid deadline",
            });
        }

        report.deadline = deadlineDate;
        await report.save();
        return res.status(200).json({
            success: true,
            message: "Deadline assigned successfully!",
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const assignReward = async (req, res) => {
    try {
        const {id} = req.params;
        const {amount} = req.body;
        if (amount === undefined || amount === null) {
            return res.status(400).json({
                success: false,
                message: "Amount is required!",
            });
        }
        if (amount < 0 || typeof amount !== "number") {
            return res.status(400).json({
                success: false,
                message: "Amount must be a valid number",
            });
        }
        const report = await Report.findById(id);
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }

        report.assignReward = amount;
        await report.save();
        return res.status(200).json({
            success: true,
            message: "Reward assignmed successfully",
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const escalateReport = async (req, res) => {
    try {
        const {id} = req.params;
        const {escalatedTo, escalateReason} = req.body;
        if (!escalatedTo) {
            return res.status(400).json({
                success: false,
                message: "Escaltion authority/department is required",
            });
        }
        if (!escalateReason) {
            return res.status(400).json({
                success: false,
                message: "Escalate reason is required!",
            });
        }
        const report = await Report.findById(id);
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }
        if (report.status === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Rejected report can't be escalated",
            });
        }

        if (report.status === "Escalated") {
            return res.status(400).json({
                success: false,
                message: "Report already escalated!",
            });
        }
        report.status = "Escalated";
        report.escalated = true;
        report.escalateReason = escalateReason;
        report.escalatedTo = escalatedTo;
        report.escalatedBy = req.user.id;
        report.escalatedAt = Date.now();
        report.reviewedBy = req.user.id;
        report.reviewedAt = new Date();
        await report.save();
        try {
            const io = req.app.get("io");
            if (report.userId) {
                const escalationTitle = "Report Escalated";
                const escalationMessage = `Your report has been escalated to ${escalatedTo}: ${escalateReason}`;
                await createNotification(io, {
                    recipient: report.userId,
                    sender: req.user.id,
                    type: "REPORT_ESCALATED",
                    title: escalationTitle,
                    message: escalationMessage,
                    relatedEntity: {
                        entityType: "Report",
                        entityId: report._id,
                    },
                });
                await sendNotificationEmailForUser(report.userId, {
                    type: "REPORT_ESCALATED",
                    title: escalationTitle,
                    message: escalationMessage,
                    actionUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/my-reports` : "",
                    actionText: "View Report",
                });
            }
            await notifyUsersByRole(io, "government", {
                sender: req.user.id,
                type: "REPORT_ESCALATED",
                title: "Report Escalated",
                message: `Report at ${report.location?.address || "reported location"} was escalated to ${escalatedTo}: ${escalateReason}`,
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });
        } catch (notificationError) {
            console.error("Report escalation notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "Report escalated successfully",
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const reportAnalytics = async (req, res) => {
    try {
        const totalReports = await Report.countDocuments();
        const approvedReports = await Report.countDocuments({status: "Approved"});
        const pendingReports = await Report.countDocuments({
            status: "Pending Review",
        });
        const rejectedReports = await Report.countDocuments({status: "Rejected"});
        const assignedReports = await Report.countDocuments({status: "Assigned"});
        const inProgressReports = await Report.countDocuments({
            status: "In Progress",
        });
        const resolvedReports = await Report.countDocuments({status: "Resolved"});
        const escalatedReports = await Report.countDocuments({
            status: "Escalated",
        });
        const highPriorityReports = await Report.countDocuments({
            priority: "High",
        });
        const criticalReports = await Report.countDocuments({
            priority: "Critical",
        });

        return res.status(200).json({
            success: true,
            message: "Government analytics fetched successfully!",
            data: {
                totalReports,
                pendingReports,
                approvedReports,
                rejectedReports,
                inProgressReports,
                resolvedReports,
                escalatedReports,
                highPriorityReports,
                criticalReports,
            },
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error!",
        });
    }
};

const assignReport = async (req, res) => {
    try {
        const {id} = req.params;
        const {department, officerId} = req.body;

        if (!department) {
            return res.status(400).json({
                success: false,
                message: "Department is required!",
            });
        }

        if (!officerId) {
            return res.status(400).json({
                success: false,
                message: "Officer ID is required!",
            });
        }

        const report = await Report.findById(id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }

        if (report.status === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Cannot assign a rejected report!",
            });
        }

        const officer = await User.findById(officerId);

        if (!officer) {
            return res.status(404).json({
                success: false,
                message: "Officer not found!",
            });
        }
        const previousOfficerId = report.assignedTo;
        report.assignedDepartment = department;
        report.assignedTo = officerId;
        report.assignedAt = new Date();
        report.status = "Assigned";

        await report.save();
        if (previousOfficerId && previousOfficerId.toString() !== officerId.toString()) {
            try {
                const previousOfficer = await User.findById(previousOfficerId);

                const {subject, html} = reportReassignedTemplate({
                    officerName: officer.name,
                    reportId: report._id,
                    wasteType: report.aiAnalysis?.wasteType,
                    location: report.location?.address,
                    previousOfficerName: previousOfficer?.name || "Previous Officer",
                    newOfficerName: officer.name,
                    reassignmentReason: "Report reassigned by government administration.",
                    reassignedAt: new Date(),
                    dashboardUrl: `${process.env.FRONTEND_URL}/government`,
                });

                if (officer.email) {
                    await sendEmail(officer.email, subject, html);
                }
            } catch (emailError) {
                console.error("Report reassignment email failed:", emailError.message);
            }
        }
        try {
            const io = req.app.get("io");
            const title = previousOfficerId ? "Report Reassigned to You" : "Report Assigned to You";
            const message = `Report at ${report.location?.address || "reported location"} (${department}) has been assigned to you.`;
            await createNotification(io, {
                recipient: officerId,
                sender: req.user.id,
                type: "REPORT_REASSIGNED",
                title,
                message,
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });
            const sentReassignEmail = previousOfficerId && previousOfficerId.toString() !== officerId.toString();
            if (!sentReassignEmail) {
                await sendNotificationEmailForUser(officer, {
                    type: "REPORT_REASSIGNED",
                    title,
                    message,
                    actionUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/government-page` : "",
                    actionText: "Open Government Dashboard",
                });
            }
        } catch (notificationError) {
            console.error("Report assignment notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "Report assigned successfully!",
            data: report,
        });
    } catch (e) {
        console.log(e);

        return res.status(500).json({
            success: false,
            message: "Internal server error!",
        });
    }
};

const updateReportStatus = async (req, res) => {
    try {
        const {id} = req.params;
        const {status} = req.body;

        const allowedStatuses = ["Assigned", "In Progress", "Resolved", "Escalated"];

        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Status is required!",
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report status!",
            });
        }

        const report = await Report.findById(id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }

        if (report.status === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Cannot update status of a rejected report!",
            });
        }

        report.status = status;
        report.reviewedBy = req.user.id;
        report.reviewedAt = new Date();

        await report.save();

        return res.status(200).json({
            success: true,
            message: "Report status updated successfully!",
            data: report,
        });
    } catch (e) {
        console.log(e);

        return res.status(500).json({
            success: false,
            message: "Internal server error!",
        });
    }
};
module.exports = {
    getAllGovReports,
    approveReport,
    rejectReport,
    assignPriority,
    assignDeadline,
    assignReward,
    escalateReport,
    reportAnalytics,
    assignReport,
    updateReportStatus,
};
