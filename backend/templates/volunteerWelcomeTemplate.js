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

const volunteerWelcomeTemplate = ({name, email, dashboardUrl}) => {
    const safeName = escapeHtml(name || "Volunteer");
    const safeEmail = escapeHtml(email || "");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: "Welcome to the GreenVision AI Volunteer Community! 🌱",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Welcome Volunteer</title>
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
                        Welcome to Our Volunteer Community!
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        We're excited to welcome you to the GreenVision AI
                        volunteer community. Thank you for taking a step
                        toward creating cleaner and healthier surroundings.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <h3 style="color:#166534; margin-top:0;">
                            Get Started
                        </h3>

                        <p style="font-size:14px; line-height:1.7;">
                            <strong>1. Visit your dashboard</strong><br />
                            Access your volunteer dashboard to explore
                            available activities and assigned tasks.
                        </p>

                        <p style="font-size:14px; line-height:1.7;">
                            <strong>2. Review your tasks</strong><br />
                            Check task locations, descriptions, priorities,
                            and schedules before participating.
                        </p>

                        <p style="font-size:14px; line-height:1.7;">
                            <strong>3. Keep your progress updated</strong><br />
                            Update task statuses through the platform
                            whenever you make progress.
                        </p>

                        <p style="font-size:14px; line-height:1.7;">
                            <strong>4. Make a difference</strong><br />
                            Participate responsibly and help build a
                            cleaner environment.
                        </p>

                    </div>

                    ${
                        safeEmail
                            ? `
                            <p style="font-size:14px; color:#666;">
                                Registered email:
                                <strong>${safeEmail}</strong>
                            </p>
                            `
                            : ""
                    }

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
                        Your time and effort matter. We look forward to
                        having you as part of this community.
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Happy volunteering!<br />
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

module.exports = volunteerWelcomeTemplate;

