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

const volunteerApprovalTemplate = ({name, email, approvedAt, dashboardUrl}) => {
    const safeName = escapeHtml(name || "Volunteer");
    const safeEmail = escapeHtml(email || "");
    const safeApprovedAt = escapeHtml(approvedAt || "Recently");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: "Your GreenVision AI volunteer application is approved! 🌱",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Volunteer Application Approved</title>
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
                        Congratulations! You're Approved.
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Great news! Your volunteer application has been
                        reviewed and approved by the GreenVision AI team.
                        You can now participate in volunteer activities
                        available to you on the platform.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Application Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Name:</strong> ${safeName}
                        </p>

                        ${
                            safeEmail
                                ? `
                                <p style="margin:8px 0;">
                                    <strong>Email:</strong> ${safeEmail}
                                </p>
                                `
                                : ""
                        }

                        <p style="margin:8px 0;">
                            <strong>Approved At:</strong> ${safeApprovedAt}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Application Status:</strong>
                            <span style="color:#15803d; font-weight:bold;">
                                Approved
                            </span>
                        </p>

                    </div>

                    <h3 style="color:#166534;">
                        What's Next?
                    </h3>

                    <ul style="font-size:14px; line-height:1.9; padding-left:22px;">
                        <li>Open your volunteer dashboard.</li>
                        <li>Review available cleanup tasks.</li>
                        <li>Check task locations and schedules.</li>
                        <li>Keep your task progress updated.</li>
                    </ul>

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
                                    Open Volunteer Dashboard
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for joining us in our mission to build
                        cleaner and healthier communities.
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Welcome aboard!<br />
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

module.exports = volunteerApprovalTemplate;
