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

const reportApprovedTemplate = ({name, reportId, wasteType, location, approvedAt, reportUrl}) => {
    const safeName = escapeHtml(name || "Citizen");
    const safeReportId = escapeHtml(reportId);
    const safeWasteType = escapeHtml(wasteType || "Not specified");
    const safeLocation = escapeHtml(location || "Not specified");
    const safeApprovedAt = escapeHtml(approvedAt || "Recently");

    // reportUrl must be validated against your trusted frontend URL
    // before it is passed into this template.
    const safeReportUrl = escapeHtml(reportUrl || "");

    return {
        subject: "Your GreenVision AI report has been approved 🌱",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Report Approved</title>
        </head>

        <body style="margin:0; padding:0; background:#f4f7f4; font-family:Arial,sans-serif;">

            <div style="max-width:600px; margin:30px auto; background:#ffffff;
                        border-radius:12px; overflow:hidden;">

                <div style="background:#15803d; padding:28px; text-align:center;">
                    <h1 style="color:#ffffff; margin:0; font-size:26px;">
                        GreenVision AI
                    </h1>
                    <p style="color:#dcfce7; margin:8px 0 0;">
                        Building a cleaner tomorrow
                    </p>
                </div>

                <div style="padding:32px; color:#333333;">

                    <h2 style="color:#15803d; margin-top:0;">
                        Your report has been approved!
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Good news! Your submitted waste report has successfully
                        passed the review process and has been approved by the
                        concerned authorities.
                    </p>

                    <div style="background:#f0fdf4; border:1px solid #bbf7d0;
                                border-radius:8px; padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Approved Report Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Report ID:</strong> ${safeReportId}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Waste Type:</strong> ${safeWasteType}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Location:</strong> ${safeLocation}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Approved At:</strong> ${safeApprovedAt}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Status:</strong>
                            <span style="color:#15803d; font-weight:bold;">
                                Approved
                            </span>
                        </p>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for taking the initiative to report an
                        environmental concern. Your contribution helps make
                        our communities cleaner and healthier.
                    </p>

                    ${
                        safeReportUrl
                            ? `
                            <div style="text-align:center; margin:28px 0;">
                                <a href="${safeReportUrl}"
                                   style="background:#15803d; color:#ffffff;
                                          padding:13px 26px; text-decoration:none;
                                          border-radius:6px; font-weight:bold;
                                          display:inline-block;">
                                    View Your Report
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:14px; line-height:1.6; color:#666;">
                        Please note that report approval does not necessarily
                        mean cleanup work has been completed or scheduled.
                        You can check your dashboard for further updates.
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Keep making a difference!<br />
                        <strong>Team GreenVision AI</strong>
                    </p>

                </div>

                <div style="background:#f8faf8; padding:18px;
                            text-align:center; font-size:12px; color:#777;">
                    © ${new Date().getFullYear()} GreenVision AI.
                    All rights reserved.
                </div>

            </div>

        </body>
        </html>
        `,
    };
};

module.exports = reportApprovedTemplate;
