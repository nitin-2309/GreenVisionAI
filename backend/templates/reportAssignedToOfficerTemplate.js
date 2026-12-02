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

const reportAssignedToOfficerTemplate = ({
    officerName,
    reportId,
    citizenName,
    wasteType,
    severity,
    priority,
    location,
    description,
    assignedAt,
    dashboardUrl,
}) => {
    if (!reportId) {
        throw new Error("Report ID is required.");
    }

    const safeOfficerName = escapeHtml(officerName || "Officer");
    const safeReportId = escapeHtml(reportId);
    const safeCitizenName = escapeHtml(citizenName || "Not specified");
    const safeWasteType = escapeHtml(wasteType || "Not specified");
    const safeSeverity = escapeHtml(severity || "Not specified");
    const safePriority = escapeHtml(priority || "Normal");
    const safeLocation = escapeHtml(location || "Not specified");
    const safeDescription = escapeHtml(description || "No additional description provided.");
    const safeAssignedAt = escapeHtml(assignedAt || "Recently");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: `New Report Assigned for Review – ${String(reportId)}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Report Assigned</title>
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
                        Government Administration Portal
                    </p>
                </div>

                <div style="padding:32px; color:#333333;">

                    <h2 style="color:#15803d; margin-top:0;">
                        New Report Assigned to You
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeOfficerName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        A new environmental report has been assigned to
                        you for review. Please examine the submitted
                        information and take the appropriate action
                        through the government dashboard.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Report Information
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Report ID:</strong> ${safeReportId}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Citizen:</strong> ${safeCitizenName}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Waste Type:</strong> ${safeWasteType}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Severity:</strong> ${safeSeverity}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Priority:</strong> ${safePriority}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Location:</strong> ${safeLocation}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Assigned At:</strong> ${safeAssignedAt}
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Report Description:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeDescription}
                            </p>
                        </div>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        Please review the report and update its status
                        after completing your assessment.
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
                                    Review Assigned Report
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; margin-top:28px;">
                        Regards,<br />
                        <strong>GreenVision AI Administration System</strong>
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

module.exports = reportAssignedToOfficerTemplate;
