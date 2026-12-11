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

const newReportAdminTemplate = ({
    officerName,
    reportId,
    citizenName,
    wasteType,
    severity,
    priority,
    location,
    description,
    submittedAt,
    dashboardUrl,
}) => {
    const safeOfficerName = escapeHtml(officerName || "Officer");
    const safeReportId = escapeHtml(reportId);
    const safeCitizenName = escapeHtml(citizenName);
    const safeWasteType = escapeHtml(wasteType);
    const safeSeverity = escapeHtml(severity);
    const safePriority = escapeHtml(priority);
    const safeLocation = escapeHtml(location);
    const safeDescription = escapeHtml(description);
    const safeSubmittedAt = escapeHtml(submittedAt);
    const safeDashboardUrl = escapeHtml(dashboardUrl);

    return {
        subject: `New Environmental Report Received — ${safePriority} Priority`,

        html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>New Environmental Report</title>
        </head>

        <body style="margin:0; padding:0; background:#f1f5f2;
                     font-family:Arial,Helvetica,sans-serif;">

            <table width="100%" cellpadding="0" cellspacing="0"
                   style="padding:35px 15px; background:#f1f5f2;">
                <tr>
                    <td align="center">

                        <table width="600" cellpadding="0" cellspacing="0"
                               style="max-width:600px; background:#ffffff;
                                      border-radius:14px; overflow:hidden;">

                            <!-- Header -->
                            <tr>
                                <td style="background:#073b35; padding:30px;
                                           text-align:center;">

                                    <h1 style="margin:0; color:#ffffff;
                                               font-size:26px;">
                                        🌱 GreenVision AI
                                    </h1>

                                    <p style="margin:10px 0 0; color:#d1fae5;
                                              font-size:13px;">
                                        Government Environmental Monitoring
                                    </p>

                                </td>
                            </tr>

                            <!-- Main Content -->
                            <tr>
                                <td style="padding:35px 30px; color:#334155;">

                                    <div style="padding:12px 16px;
                                                background:#fff7ed;
                                                border:1px solid #fed7aa;
                                                border-radius:8px;
                                                color:#9a3412;
                                                font-size:12px;
                                                font-weight:bold;
                                                text-align:center;">
                                        NEW ENVIRONMENTAL REPORT
                                    </div>

                                    <h2 style="color:#064e3b; font-size:23px;">
                                        New report requires your attention
                                    </h2>

                                    <p style="font-size:15px; line-height:1.7;">
                                        Hello ${safeOfficerName},
                                    </p>

                                    <p style="font-size:14px; line-height:1.8;">
                                        A new environmental issue has been
                                        submitted by a citizen through
                                        GreenVision AI. Please review the
                                        report and take appropriate action.
                                    </p>

                                    <!-- Priority -->
                                    <div style="margin:22px 0; padding:16px;
                                                background:#fef2f2;
                                                border:1px solid #fecaca;
                                                border-radius:10px;">

                                        <p style="margin:0; color:#991b1b;
                                                  font-size:12px;
                                                  font-weight:bold;">
                                            REPORT PRIORITY
                                        </p>

                                        <h2 style="margin:8px 0 0;
                                                   color:#b91c1c;
                                                   font-size:22px;">
                                            ${safePriority}
                                        </h2>

                                    </div>

                                    <!-- Report Details -->
                                    <div style="padding:20px;
                                                background:#f0fdf4;
                                                border:1px solid #bbf7d0;
                                                border-radius:10px;">

                                        <h3 style="margin-top:0;
                                                   color:#166534;">
                                            Report information
                                        </h3>

                                        <table width="100%" cellpadding="7"
                                               cellspacing="0"
                                               style="font-size:13px;
                                                      color:#334155;">

                                            <tr>
                                                <td><strong>Report ID</strong></td>
                                                <td align="right">${safeReportId}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Citizen</strong></td>
                                                <td align="right">${safeCitizenName}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Waste type</strong></td>
                                                <td align="right">${safeWasteType}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>AI severity</strong></td>
                                                <td align="right">${safeSeverity}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Priority</strong></td>
                                                <td align="right">${safePriority}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Location</strong></td>
                                                <td align="right">${safeLocation}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Submitted</strong></td>
                                                <td align="right">${safeSubmittedAt}</td>
                                            </tr>

                                        </table>

                                    </div>

                                    <!-- Description -->
                                    <div style="margin-top:20px; padding:18px;
                                                background:#f8fafc;
                                                border:1px solid #e2e8f0;
                                                border-radius:10px;">

                                        <h3 style="margin-top:0;
                                                   color:#334155;
                                                   font-size:14px;">
                                            Citizen's description
                                        </h3>

                                        <p style="margin-bottom:0;
                                                  font-size:13px;
                                                  line-height:1.8;
                                                  color:#475569;">
                                            ${safeDescription}
                                        </p>

                                    </div>

                                    <p style="margin-top:25px;
                                              font-size:14px;
                                              line-height:1.8;">
                                        Please access the government dashboard
                                        to review the report, verify the
                                        information and determine the next
                                        appropriate action.
                                    </p>

                                    <!-- CTA -->
                                    <div style="text-align:center;
                                                margin:30px 0;">

                                        <a href="${safeDashboardUrl}"
                                           style="display:inline-block;
                                                  padding:14px 28px;
                                                  background:#087f5b;
                                                  color:#ffffff;
                                                  text-decoration:none;
                                                  font-size:14px;
                                                  font-weight:bold;
                                                  border-radius:8px;">
                                            Review Environmental Report
                                        </a>

                                    </div>

                                    <p style="font-size:13px;
                                              color:#64748b;
                                              line-height:1.7;">
                                        This is an automated operational
                                        notification from GreenVision AI.
                                    </p>

                                    <p style="font-size:14px;
                                              font-weight:bold;
                                              color:#065f46;">
                                        GreenVision AI — Government Operations
                                    </p>

                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding:20px;
                                           background:#f8fafc;
                                           text-align:center;">

                                    <p style="margin:0; color:#64748b;
                                              font-size:12px;">
                                        © ${new Date().getFullYear()}
                                        GreenVision AI. All rights reserved.
                                    </p>

                                    <p style="margin:8px 0 0;
                                              color:#94a3b8;
                                              font-size:11px;">
                                        Automated email. Please do not reply.
                                    </p>

                                </td>
                            </tr>

                        </table>

                    </td>
                </tr>
            </table>

        </body>
        </html>
        `,
    };
};

module.exports = newReportAdminTemplate;
