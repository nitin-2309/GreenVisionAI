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

const reportRejectedTemplate = ({name, reportId, wasteType, location, rejectionReason, rejectedAt, reportUrl}) => {
    if (!rejectionReason || !String(rejectionReason).trim()) {
        throw new Error("A rejection reason is required.");
    }

    const safeName = escapeHtml(name || "Citizen");
    const safeReportId = escapeHtml(reportId);
    const safeWasteType = escapeHtml(wasteType || "Not specified");
    const safeLocation = escapeHtml(location || "Not specified");
    const safeReason = escapeHtml(rejectionReason);
    const safeRejectedAt = escapeHtml(rejectedAt || "Recently");

    // Validate reportUrl against your trusted frontend origin
    // before passing it into this template.
    const safeReportUrl = escapeHtml(reportUrl || "");

    return {
        subject: "Update regarding your GreenVision AI report",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Report Update</title>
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

                    <h2 style="color:#b45309; margin-top:0;">
                        Update on Your Submitted Report
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for reporting an environmental concern
                        through GreenVision AI.
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        After reviewing your submission, the concerned
                        authorities were unable to approve this report.
                        Please review the reason below.
                    </p>

                    <div style="background:#fff7ed;
                                border:1px solid #fed7aa;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#9a3412;
                                  font-weight:bold;">
                            Rejection Details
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
                            <strong>Rejected At:</strong> ${safeRejectedAt}
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Reason for rejection:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeReason}
                            </p>
                        </div>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        If you believe this decision was made in error,
                        please review your report details and contact the
                        appropriate support team.
                    </p>

                    ${
                        safeReportUrl
                            ? `
                            <div style="text-align:center; margin:28px 0;">
                                <a href="${safeReportUrl}"
                                   style="background:#15803d; color:#ffffff;
                                          padding:13px 26px;
                                          text-decoration:none;
                                          border-radius:6px;
                                          font-weight:bold;
                                          display:inline-block;">
                                    View Report Details
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; line-height:1.7;">
                        We appreciate your effort in helping create a
                        cleaner and healthier environment.
                    </p>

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

module.exports = reportRejectedTemplate;
