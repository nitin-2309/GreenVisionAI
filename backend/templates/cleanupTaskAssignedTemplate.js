const escapeHtml = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[char];
    });

const cleanupTaskAssignedTemplate = ({
    volunteerName,
    taskId,
    taskTitle,
    wasteType,
    location,
    description,
    priority,
    scheduledDate,
    dashboardUrl,
}) => {
    const safeVolunteerName = escapeHtml(volunteerName || "Volunteer");
    const safeTaskId = escapeHtml(taskId);
    const safeTaskTitle = escapeHtml(taskTitle || "Cleanup Task");
    const safeWasteType = escapeHtml(wasteType || "Not specified");
    const safeLocation = escapeHtml(location || "Not specified");
    const safeDescription = escapeHtml(description || "No additional details provided.");
    const safePriority = escapeHtml(priority || "Normal");
    const safeScheduledDate = escapeHtml(scheduledDate || "Not yet scheduled");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: "A new cleanup task has been assigned to you 🌱",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Cleanup Task Assigned</title>
        </head>

        <body style="margin:0; padding:0; background:#f4f7f4;
                     font-family:Arial,sans-serif;">

            <div style="max-width:600px; margin:30px auto;
                        background:#ffffff; border-radius:12px;
                        overflow:hidden;">

                <div style="background:#15803d; padding:28px;
                            text-align:center;">
                    <h1 style="color:#ffffff; margin:0; font-size:26px;">
                        GreenVision AI
                    </h1>
                    <p style="color:#dcfce7; margin:8px 0 0;">
                        Building a cleaner tomorrow
                    </p>
                </div>

                <div style="padding:32px; color:#333333;">

                    <h2 style="color:#15803d; margin-top:0;">
                        A Cleanup Task Has Been Assigned!
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeVolunteerName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for volunteering with GreenVision AI.
                        A new cleanup task has been assigned to you.
                        Please review the details below.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Cleanup Task Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Task ID:</strong> ${safeTaskId}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Task:</strong> ${safeTaskTitle}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Waste Type:</strong> ${safeWasteType}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Location:</strong> ${safeLocation}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Priority:</strong> ${safePriority}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Scheduled Date:</strong> ${safeScheduledDate}
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Task Description:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeDescription}
                            </p>
                        </div>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        Please visit your volunteer dashboard to review
                        the task and check its current status.
                    </p>

                    ${
                        safeDashboardUrl
                            ? `
                            <div style="text-align:center; margin:28px 0;">
                                <a href="${safeDashboardUrl}"
                                   style="background:#15803d; color:#ffffff;
                                          padding:13px 26px;
                                          text-decoration:none;
                                          border-radius:6px;
                                          font-weight:bold;
                                          display:inline-block;">
                                    View Assigned Task
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:14px; line-height:1.6; color:#666;">
                        If you cannot participate in this task, please
                        update your availability through the platform
                        or contact the concerned administrator.
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Thank you for making a difference!<br />
                        <strong>Team GreenVision AI</strong>
                    </p>

                </div>

                <div style="background:#f8faf8; padding:18px;
                            text-align:center; font-size:12px;
                            color:#777;">
                    © ${new Date().getFullYear()} GreenVision AI.
                    All rights reserved.
                </div>

            </div>

        </body>
        </html>
        `,
    };
};

module.exports = cleanupTaskAssignedTemplate;
