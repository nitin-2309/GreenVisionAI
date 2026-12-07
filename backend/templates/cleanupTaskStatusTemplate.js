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

const cleanupTaskStatusTemplate = ({
    recipientName,
    taskId,
    taskTitle,
    oldStatus,
    newStatus,
    location,
    message,
    updatedAt,
    dashboardUrl,
}) => {
    if (!newStatus || !String(newStatus).trim()) {
        throw new Error("New task status is required.");
    }

    const safeRecipientName = escapeHtml(recipientName || "User");
    const safeTaskId = escapeHtml(taskId);
    const safeTaskTitle = escapeHtml(taskTitle || "Cleanup Task");
    const safeOldStatus = escapeHtml(oldStatus || "Not specified");
    const safeNewStatus = escapeHtml(newStatus);
    const safeLocation = escapeHtml(location || "Not specified");
    const safeMessage = escapeHtml(message || "The cleanup task status has been updated.");
    const safeUpdatedAt = escapeHtml(updatedAt || "Recently");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: `Cleanup task status updated: ${String(newStatus)}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Cleanup Task Status Update</title>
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
                        Cleanup Task Status Updated
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeRecipientName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        There has been an update to the status of a cleanup
                        task associated with your GreenVision AI activity.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Task Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Task ID:</strong> ${safeTaskId}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Task:</strong> ${safeTaskTitle}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Location:</strong> ${safeLocation}
                        </p>

                        <div style="margin-top:18px; padding:14px;
                                    background:#ffffff; border-radius:6px;">

                            <p style="margin:0 0 12px;">
                                <strong>Previous Status:</strong>
                                ${safeOldStatus}
                            </p>

                            <p style="margin:0;">
                                <strong>New Status:</strong>
                                <span style="color:#15803d; font-weight:bold;">
                                    ${safeNewStatus}
                                </span>
                            </p>

                        </div>

                        <div style="margin-top:16px;">
                            <strong>Update Message:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeMessage}
                            </p>
                        </div>

                        <p style="margin:16px 0 0; font-size:13px; color:#666;">
                            <strong>Updated At:</strong> ${safeUpdatedAt}
                        </p>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        You can visit your dashboard to view the latest
                        task information.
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
                                    View Task Details
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; margin-top:28px;">
                        Regards,<br />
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

module.exports = cleanupTaskStatusTemplate;

