const Report = require("../models/Report.js");
const User = require("../models/User.js");
const cloudinary = require("../utils/cloudinary.js");
const fs = require("fs");
const {analyzeImage} = require("../services/VisionService.js");
const {report} = require("process");
const {analyzeImageController} = require("./visionController.js");
const sendEmail = require("../utils/sendEmail");
const reportSubmittedTemplate = require("../templates/reportSubmittedReportTemplate");
const newReportAdminTemplate = require("../templates/newReportAdminTemplate");
const {createNotification, notifyUsersByRole} = require("../services/notificationService");
const {cleanupTempFiles} = require("../utils/cleanupFiles");
const analyzeReport = async (req, res) => {
    try {
        const {description} = req.body;

        if (!description) {
            return res.status(400).json({
                success: false,
                message: "Description is required",
            });
        }

        if (!req.files?.image?.[0]) {
            return res.status(400).json({
                success: false,
                message: "Image is required",
            });
        }

        const image = req.files.image[0];

        const result = await analyzeImage(image);

        return res.status(200).json({
            success: true,
            message: "Image analyzed successfully",
            analysis: result,
        });
    } catch (error) {
        console.error("AI analysis error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to analyze image",
        });
    }
};
const createReport = async (req, res) => {
    try {
        const {description, address, city, longitude, latitude, aiAnalysis} = req.body;
        console.log("function started");
        console.log("address :", address);
        console.log("city", city);
        if (!description) {
            return res.status(400).json({
                success: false,
                message: "Description is required!",
            });
        }
        // console.log(req.file);
        // console.log("nikku");
        // console.log(req.files.image);
        if (!req.files) {
            return res.status(400).json({
                success: false,
                message: "Image is required",
            });
        }
        // console.log(req.files);
        // console.log(req.files.image);
        console.log("nikku");
        const image = req.files?.image?.[0];
        console.log(image);
        if (!image) {
            return res.status(400).json({
                success: false,
                message: "Image is required",
            });
        }
        if (!aiAnalysis) {
            return res.status(400).json({
                success: false,
                message: "AI analysis is required",
            });
        }
        const parsedAnalysis = JSON.parse(aiAnalysis);
        // const result = await analyzeImage(image);

        const uploadedImage = await cloudinary.uploader.upload(image.path);
        cleanupTempFiles(req);
        const report = await Report.create({
            userId: req.user.id,
            description: description,
            location: {
                latitude,
                longitude,
                address,
                city,
            },
            imageUrl: uploadedImage.secure_url,
            imagePublicId: uploadedImage.public_id,
            aiAnalysis: parsedAnalysis,
            priority: parsedAnalysis.severity,
            status: "Pending Review",
        });
        // if (req.file && fs.existsSync(req.file.path)) {
        //   fs.unlinkSync(req.file.path);
        // }
        try {
            const submittingUser = await User.findById(req.user.id).select("name email").lean();
            if (submittingUser?.email) {
                const {subject, html} = reportSubmittedTemplate({
                    name: submittingUser.name,
                    reportId: report._id,
                    wasteType: report.aiAnalysis?.wasteType,
                    severity: report.priority,
                    location: report.location?.address,
                    submittedAt: report.createdAt,
                    reportUrl: `${process.env.FRONTEND_URL}/my-reports`,
                });

                await sendEmail(submittingUser.email, subject, html);
            }
        } catch (emailError) {
            console.error("Report submission email failed:", emailError.message);
        }
        try {
            const io = req.app.get("io");
            await createNotification(io, {
                recipient: req.user.id,
                sender: req.user.id,
                type: "REPORT_SUBMITTED",
                title: "Report Submitted",
                message: `Your environmental report at ${report.location?.address || "your location"} has been submitted for review.`,
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });
            await notifyUsersByRole(io, "government", {
                sender: req.user.id,
                type: "REPORT_SUBMITTED",
                title: "New Environmental Report",
                message: `A new ${report.priority || "Medium"} priority report was submitted at ${report.location?.address || "a reported location"}.`,
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });
        } catch (notificationError) {
            console.error("Report submission notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "Report created successfully!",
            data: report,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getAllReports = async (req, res) => {
    try {
        const reports = await Report.find().sort({createdAt: -1}).populate("userId", "name email");
        console.log("reports in backend:", reports);
        return res.status(200).json({
            success: true,
            reports,
        });
    } catch (e) {
        console.log(e);
        console.log(e.message);
        return res.status(500).json({
            success: false,
            message: e.message,
        });
    }
};

const getReport = async (req, res) => {
    try {
        const {id} = req.params;
        const report = await Report.findById(id).populate("userId", "name email");
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Invalid report",
            });
        }
        return res.status(200).json({
            success: true,
            report,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getMyReports = async (req, res) => {
    try {
        const reports = await Report.find({userId: req.user.id}).populate("userId", "name email").sort({
            createdAt: -1,
        });
        if (reports.length == 0) {
            return res.status(404).json({
                success: false,
                message: "No reports found!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "reports fetched successfully!",
            reports,
        });
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const sendEscalationReport = async (req, res) => {
    try {
        const {id} = req.params;
        const report = await Report.findById(id).populate("userId", "name email");
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }
        const {subject, html} = reportEscalatedTemplate({
            officerName: "Municipal Corporation",
            reportId: report._id,
            citizenName: report.userId?.name,
            wasteType: report.aiAnalysis?.wasteType,
            severity: report.aiAnalysis?.severity,
            priority: report.priority,
            location: report.location?.address,
            escalationReason: "Report requires manual review",
            description: report.description,
            escalatedAt: new Date(),
            dashboardUrl: process.env.FRONTEND_URL,
        });

        await sendEmail(process.env.MUNICIPAL_CORPORATION_EMAIL, subject, html);
        try {
            const io = req.app.get("io");
            await notifyUsersByRole(io, "government", {
                sender: req.user?.id || null,
                type: "REPORT_ESCALATED",
                title: "Report Escalated",
                message: `Report at ${report.location?.address || "reported location"} has been escalated for manual review.`,
                relatedEntity: {
                    entityType: "Report",
                    entityId: report._id,
                },
            });
        } catch (notificationError) {
            console.error("Escalation notification failed:", notificationError.message);
        }
        return res.status(200).json({
            success: true,
            message: "Escalation email sent successfully",
        });
    } catch (error) {
        console.error("Escalation email error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to send escalation email",
        });
    }
};
// const getMyReports = async (req, res) => {
//   try {
//     console.log("========== MY REPORTS ==========");
//     console.log("REQ.USER:", req.user);
//     console.log("REQ.USER.ID:", req.user.id);

//     const allReports = await Report.find();

//     console.log("TOTAL REPORTS:", allReports.length);

//     allReports.forEach((report) => {
//       console.log(
//         "Report:",
//         report._id.toString(),
//         "| userId:",
//         report.userId.toString(),
//       );
//     });

//     const reports = await Report.find({
//       userId: req.user.id,
//     }).sort({ createdAt: -1 });

//     console.log("MATCHING REPORTS:", reports.length);
//     console.log("================================");

//     return res.status(200).json({
//       success: true,
//       reports,
//     });
//   } catch (e) {
//     console.log("GET MY REPORTS ERROR:", e);

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };
const updateReport = async (req, res) => {
    try {
        const {id} = req.params;
        const {
            description,
            latitude,
            longitude,
            address,
            city,
            priority,
            wasteType,
            severity,
            location,
            aiAnalysis,
        } = req.body;

        const report = await Report.findById(id);
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }
        if (report.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to perform this action.",
            });
        }
        if (report.status !== "Pending Review") {
            return res.status(400).json({
                success: false,
                message: "Only pending reports can be edited.",
            });
        }

        if (description !== undefined) {
            report.description = description;
        }

        const parsedLocation =
            typeof location === "string"
                ? (() => {
                      try {
                          return JSON.parse(location);
                      } catch {
                          return {};
                      }
                  })()
                : location || {};

        const nextLat = latitude ?? parsedLocation.latitude;
        const nextLng = longitude ?? parsedLocation.longitude;
        const nextAddress = address ?? parsedLocation.address;
        const nextCity = city ?? parsedLocation.city;

        if (!report.location) report.location = {};
        if (nextLat !== undefined && nextLat !== "") {
            const numLat = Number(nextLat);
            if (!Number.isNaN(numLat)) report.location.latitude = numLat;
        }
        if (nextLng !== undefined && nextLng !== "") {
            const numLng = Number(nextLng);
            if (!Number.isNaN(numLng)) report.location.longitude = numLng;
        }
        if (nextAddress !== undefined) {
            report.location.address = nextAddress;
        }
        if (nextCity !== undefined) {
            report.location.city = nextCity;
        }

        const allowedPriorities = ["Low", "Medium", "High", "Critical"];
        if (priority && allowedPriorities.includes(priority)) {
            report.priority = priority;
        }

        const parsedAi =
            typeof aiAnalysis === "string"
                ? (() => {
                      try {
                          return JSON.parse(aiAnalysis);
                      } catch {
                          return {};
                      }
                  })()
                : aiAnalysis || {};

        const nextWasteType = wasteType ?? parsedAi.wasteType;
        const nextSeverity = severity ?? parsedAi.severity;
        if (!report.aiAnalysis) report.aiAnalysis = {};
        if (nextWasteType !== undefined) {
            report.aiAnalysis.wasteType = nextWasteType;
        }
        if (nextSeverity !== undefined) {
            report.aiAnalysis.severity = nextSeverity;
        }

        const uploadedFile =
            req.file || req.files?.image?.[0] || req.files?.imageUrl?.[0];

        if (uploadedFile) {
            if (report.imagePublicId) {
                try {
                    await cloudinary.uploader.destroy(report.imagePublicId);
                } catch (cloudErr) {
                    console.warn("Cloudinary cleanup warning:", cloudErr.message);
                }
            }
            const uploadedImage = await cloudinary.uploader.upload(uploadedFile.path);

            report.imageUrl = uploadedImage.secure_url;
            report.imagePublicId = uploadedImage.public_id;

            if (fs.existsSync(uploadedFile.path)) {
                fs.unlinkSync(uploadedFile.path);
            }
        }

        await report.save();

        return res.status(200).json({
            success: true,
            message: "Report updated successfully",
            report,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const deleteReport = async (req, res) => {
    try {
        const {id} = req.params;
        const report = await Report.findById(id);
        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found!",
            });
        }
        if (report.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to perform this action.",
            });
        }
        if (report.status !== "Pending Review") {
            return res.status(400).json({
                success: false,
                message: "Only pending reports can be deleted.",
            });
        }
        if (report.imagePublicId) {
            try {
                await cloudinary.uploader.destroy(report.imagePublicId);
            } catch (cloudErr) {
                console.warn("Cloudinary destroy warning:", cloudErr.message);
            }
        }
        await Report.findByIdAndDelete(id);
        return res.status(200).json({
            success: true,
            message: "Report deleted successfully!",
            deletedId: id,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const deleteAllReports = async (req, res) => {
    try {
        const reports = await Report.find({userId: req.user.id});
        for (const report of reports) {
            if (report.imagePublicId) {
                await cloudinary.uploader.destroy(report.imagePublicId);
            }
        }
        await Report.deleteMany({userId: req.user.id});
        return res.status(200).json({
            success: true,
            message: "Reports deleted successfully!",
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "All reports deleted successfully",
        });
    }
};
module.exports = {
    analyzeReport,
    createReport,
    getAllReports,
    getReport,
    updateReport,
    deleteReport,
    deleteAllReports,
    getMyReports,
    sendEscalationReport,
};
