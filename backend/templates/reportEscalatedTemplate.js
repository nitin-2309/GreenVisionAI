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

const reportEscalatedTemplate = ({
    officerName,
    reportId,
    citizenName,
    wasteType,
    severity,
    priority,
    location,
    escalationReason,
    description,
    escalatedAt,
    dashboardUrl,
}) => {
    if (!reportId) {
        throw new Error("Report ID is required.");
    }

    if (!escalationReason || !String(escalationReason).trim()) {
        throw new Error("Escalation reason is required.");
    }

    const safeOfficerName = escapeHtml(officerName || "Senior Officer");
    const safeReportId = escapeHtml(reportId);
    const safeCitizenName = escapeHtml(citizenName || "Not specified");
    const safeWasteType = escapeHtml(wasteType || "Not specified");
    const safeSeverity = escapeHtml(severity || "Not specified");
    const safePriority = escapeHtml(priority || "High");
    const safeLocation = escapeHtml(location || "Not specified");
    const safeReason = escapeHtml(escalationReason);
    const safeDescription = escapeHtml(description || "No additional description provided.");
    const safeEscalatedAt = escapeHtml(escalatedAt || "Recently");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: `URGENT: Environmental Report Escalated – ${String(reportId)}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Report Escalation Alert</title>
        </head>

        <body style="margin:0; padding:0; background:#f4f7f4;
                     font-family:Arial,sans-serif;">

            <div style="max-width:600px; margin:30px auto;
                        background:#ffffff; border-radius:12px;
                        overflow:hidden;">

                <div style="background:#b45309; padding:28px;
                            text-align:center;">
                    <h1 style="color:#ffffff; margin:0; font-size:26px;">
                        GreenVision AI
                    </h1>
                    <p style="color:#ffedd5; margin:8px 0 0;">
                        Government Escalation Alert
                    </p>
                </div>

                <div style="padding:32px; color:#333333;">

                    <h2 style="color:#b45309; margin-top:0;">
                        Environmental Report Escalated
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeOfficerName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        An environmental report has been escalated and
                        requires your attention. Please review the
                        information and determine the appropriate
                        administrative action.
                    </p>

                    <div style="background:#fff7ed;
                                border:1px solid #fed7aa;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#9a3412;
                                  font-weight:bold;">
                            Escalation Details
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
                            <strong>Escalated At:</strong> ${safeEscalatedAt}
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Reason for Escalation:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeReason}
                            </p>
                        </div>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Report Description:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeDescription}
                            </p>
                        </div>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        Please review the escalated report and take
                        appropriate action according to your
                        department's procedures.
                    </p>

                    ${
                        safeDashboardUrl
                            ? `
                            <div style="text-align:center; margin:28px 0;">
                                <a href="${safeDashboardUrl}"
                                   style="background:#b45309; color:#ffffff;
                                          padding:13px 26px;
                                          text-decoration:none;
                                          border-radius:6px;
                                          font-weight:bold;
                                          display:inline-block;">
                                    Review Escalated Report
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:14px; color:#666;
                              line-height:1.7;">
                        This is an automated escalation notification.
                        Please do not reply directly to this email.
                    </p>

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

module.exports = reportEscalatedTemplate;
