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

const reportSubmittedTemplate = ({name, reportId, wasteType, severity, location, submittedAt, reportUrl}) => {
    const safeName = escapeHtml(name);
    const safeReportId = escapeHtml(reportId);
    const safeWasteType = escapeHtml(wasteType);
    const safeSeverity = escapeHtml(severity);
    const safeLocation = escapeHtml(location);
    const safeSubmittedAt = escapeHtml(submittedAt);
    const safeReportUrl = escapeHtml(reportUrl);

    return {
        subject: "Your environmental report has been submitted 🌱",

        html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Report Submitted</title>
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
                                <td style="background:#087f5b; padding:30px;
                                           text-align:center;">

                                    <h1 style="margin:0; color:#ffffff;
                                               font-size:26px;">
                                        🌱 GreenVision AI
                                    </h1>

                                    <p style="margin:10px 0 0; color:#d1fae5;
                                              font-size:13px;">
                                        Building a Cleaner, Greener Tomorrow
                                    </p>

                                </td>
                            </tr>

                            <!-- Content -->
                            <tr>
                                <td style="padding:35px 30px; color:#334155;">

                                    <div style="text-align:center; margin-bottom:25px;">
                                        <div style="display:inline-block;
                                                    background:#dcfce7;
                                                    color:#15803d;
                                                    padding:13px 17px;
                                                    border-radius:50%;
                                                    font-size:25px;">
                                            ✓
                                        </div>
                                    </div>

                                    <h2 style="color:#064e3b; font-size:23px;
                                               text-align:center;">
                                        Report submitted successfully!
                                    </h2>

                                    <p style="font-size:15px; line-height:1.8;">
                                        Hello ${safeName},
                                    </p>

                                    <p style="font-size:14px; line-height:1.8;">
                                        Thank you for taking the initiative to
                                        report an environmental issue.
                                        Your report has been successfully
                                        submitted to GreenVision AI.
                                    </p>

                                    <!-- Report Details -->
                                    <div style="margin-top:25px; padding:20px;
                                                background:#f0fdf4;
                                                border:1px solid #bbf7d0;
                                                border-radius:10px;">

                                        <h3 style="margin-top:0; color:#166534;">
                                            Report details
                                        </h3>

                                        <table width="100%" cellpadding="7"
                                               cellspacing="0"
                                               style="font-size:13px; color:#334155;">

                                            <tr>
                                                <td><strong>Report ID</strong></td>
                                                <td align="right">${safeReportId}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Waste type</strong></td>
                                                <td align="right">${safeWasteType}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Severity</strong></td>
                                                <td align="right">${safeSeverity}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Location</strong></td>
                                                <td align="right">${safeLocation}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Submitted at</strong></td>
                                                <td align="right">${safeSubmittedAt}</td>
                                            </tr>

                                            <tr>
                                                <td><strong>Status</strong></td>
                                                <td align="right"
                                                    style="color:#d97706;
                                                           font-weight:bold;">
                                                    Pending Review
                                                </td>
                                            </tr>

                                        </table>
                                    </div>

                                    <p style="margin-top:25px;
                                              font-size:14px; line-height:1.8;">
                                        Our team will review your report.
                                        You can track its progress through
                                        your GreenVision AI dashboard.
                                    </p>

                                    <!-- CTA -->
                                    <div style="text-align:center; margin:30px 0;">

                                        <a href="${safeReportUrl}"
                                           style="display:inline-block;
                                                  padding:14px 28px;
                                                  background:#087f5b;
                                                  color:#ffffff;
                                                  text-decoration:none;
                                                  font-size:14px;
                                                  font-weight:bold;
                                                  border-radius:8px;">
                                            Track My Report
                                        </a>

                                    </div>

                                    <p style="font-size:13px; line-height:1.7;
                                              color:#64748b;">
                                        Your contribution helps us identify
                                        environmental problems and coordinate
                                        meaningful cleanup efforts.
                                    </p>

                                    <p style="font-size:14px; font-weight:bold;
                                              color:#065f46;">
                                        Team GreenVision AI 🌍
                                    </p>

                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding:20px; background:#f8fafc;
                                           text-align:center;">

                                    <p style="margin:0; color:#64748b;
                                              font-size:12px;">
                                        © ${new Date().getFullYear()}
                                        GreenVision AI. All rights reserved.
                                    </p>

                                    <p style="margin:8px 0 0; color:#94a3b8;
                                              font-size:11px;">
                                        This is an automated email.
                                        Please do not reply directly.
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

module.exports = reportSubmittedTemplate;
