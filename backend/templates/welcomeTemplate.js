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

const welcomeTemplate = ({name, email, role, dashboardUrl}) => {
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeRole = escapeHtml(role);
    const safeDashboardUrl = escapeHtml(dashboardUrl);

    return {
        subject: "Welcome to GreenVision AI 🌱",

        html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to GreenVision AI</title>
        </head>

        <body style="margin:0; padding:0; background-color:#f1f5f2;
                     font-family:Arial,Helvetica,sans-serif;">

            <table width="100%" cellpadding="0" cellspacing="0"
                   style="padding:35px 15px; background-color:#f1f5f2;">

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
                                               font-size:27px;">
                                        🌱 GreenVision AI
                                    </h1>

                                    <p style="margin:10px 0 0; color:#d1fae5;
                                              font-size:13px;">
                                        Building a Cleaner, Greener Tomorrow
                                    </p>

                                </td>
                            </tr>

                            <!-- Main Content -->
                            <tr>
                                <td style="padding:35px 30px; color:#334155;">

                                    <h2 style="color:#064e3b; font-size:23px;">
                                        Welcome aboard, ${safeName}! 👋
                                    </h2>

                                    <p style="font-size:15px; line-height:1.7;">
                                        We're excited to have you join
                                        <strong>GreenVision AI</strong>.
                                        Together, we can create cleaner,
                                        healthier and more sustainable communities.
                                    </p>

                                    <p style="font-size:14px; line-height:1.7;">
                                        Our platform combines artificial intelligence
                                        and community participation to identify
                                        environmental issues and coordinate cleanup
                                        activities.
                                    </p>

                                    <!-- Features -->
                                    <h3 style="color:#065f46; margin-top:28px;">
                                        What you can do
                                    </h3>

                                    <ul style="padding-left:20px;
                                               font-size:14px; line-height:2;">

                                        <li>
                                            <strong>Report environmental issues:</strong>
                                            Report waste accumulation in your surroundings.
                                        </li>

                                        <li>
                                            <strong>Track report progress:</strong>
                                            Monitor the status of your reports.
                                        </li>

                                        <li>
                                            <strong>Participate in cleanups:</strong>
                                            Join cleanup activities in your community.
                                        </li>

                                        <li>
                                            <strong>Make an impact:</strong>
                                            Contribute to measurable environmental change.
                                        </li>

                                    </ul>

                                    <!-- Account Details -->
                                    <div style="margin-top:25px; padding:20px;
                                                background:#f0fdf4;
                                                border:1px solid #bbf7d0;
                                                border-radius:10px;">

                                        <h3 style="margin-top:0; color:#166534;">
                                            Your account details
                                        </h3>

                                        <p style="font-size:13px; line-height:1.8;">
                                            <strong>Name:</strong> ${safeName}<br>
                                            <strong>Email:</strong> ${safeEmail}<br>
                                            <strong>Account type:</strong> ${safeRole}
                                        </p>

                                    </div>

                                    <!-- CTA -->
                                    <div style="text-align:center; margin:32px 0;">

                                        <a href="${safeDashboardUrl}"
                                           style="display:inline-block;
                                                  padding:14px 28px;
                                                  background:#087f5b;
                                                  color:#ffffff;
                                                  text-decoration:none;
                                                  font-size:14px;
                                                  font-weight:bold;
                                                  border-radius:8px;">

                                            Explore GreenVision AI

                                        </a>

                                    </div>

                                    <p style="font-size:14px; line-height:1.7;">
                                        Small actions can create a significant
                                        environmental impact.
                                    </p>

                                    <p style="font-size:14px; line-height:1.7;">
                                        Thank you for being part of this movement!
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

export default welcomeTemplate;
