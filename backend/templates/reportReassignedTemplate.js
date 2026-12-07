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

const reportReassignedTemplate = ({
    officerName,
    reportId,
    wasteType,
    location,
    previousOfficerName,
    newOfficerName,
    reassignmentReason,
    reassignedAt,
    dashboardUrl,
}) => {
    if (!reportId) {
        throw new Error("Report ID is required.");
    }

    const safeOfficerName = escapeHtml(officerName || "Officer");
    const safeReportId = escapeHtml(reportId);
    const safeWasteType = escapeHtml(wasteType || "Not specified");
    const safeLocation = escapeHtml(location || "Not specified");
    const safePreviousOfficer = escapeHtml(previousOfficerName || "Previously assigned officer");
    const safeNewOfficer = escapeHtml(newOfficerName || "Another authorized officer");
    const safeReason = escapeHtml(reassignmentReason || "Administrative reassignment");
    const safeReassignedAt = escapeHtml(reassignedAt || "Recently");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: `Report Reassigned – ${String(reportId)}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Report Reassigned</title>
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

                    <h2 style="color:#b45309; margin-top:0;">
                        Report Assignment Updated
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeOfficerName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Please be informed that the following report,
                        which was previously assigned to you, has been
                        reassigned to another officer.
                    </p>

                    <div style="background:#fff7ed;
                                border:1px solid #fed7aa;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#9a3412;
                                  font-weight:bold;">
                            Reassignment Details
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
                            <strong>Previous Officer:</strong> ${safePreviousOfficer}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>New Officer:</strong> ${safeNewOfficer}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Reassigned At:</strong> ${safeReassignedAt}
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Reason for Reassignment:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeReason}
                            </p>
                        </div>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        You are no longer responsible for handling this
                        report. Please refer to your dashboard for your
                        current assignments.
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
                                    View Current Assignments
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

module.exports = reportReassignedTemplate;
