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

const resetPasswordTemplate = ({name, resetUrl, expiresIn = "15 minutes"}) => {
    const safeName = escapeHtml(name);
    const safeUrl = escapeHtml(resetUrl);
    const safeExpiry = escapeHtml(expiresIn);

    return {
        subject: "Reset your GreenVision AI password 🔐",

        html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset</title>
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

                            <!-- Main Content -->
                            <tr>
                                <td style="padding:35px 30px; color:#334155;">

                                    <h2 style="color:#064e3b; font-size:23px;">
                                        Password reset request 🔐
                                    </h2>

                                    <p style="font-size:15px; line-height:1.7;">
                                        Hello ${safeName},
                                    </p>

                                    <p style="font-size:14px; line-height:1.8;">
                                        We received a request to reset the password
                                        associated with your GreenVision AI account.
                                    </p>

                                    <p style="font-size:14px; line-height:1.8;">
                                        Click the button below to create a new password.
                                    </p>

                                    <!-- Reset Button -->
                                    <div style="text-align:center; margin:32px 0;">

                                        <a href="${safeUrl}"
                                           style="display:inline-block;
                                                  padding:15px 30px;
                                                  background:#087f5b;
                                                  color:#ffffff;
                                                  text-decoration:none;
                                                  font-size:14px;
                                                  font-weight:bold;
                                                  border-radius:8px;">
                                            Reset My Password
                                        </a>

                                    </div>

                                    <!-- Expiry Information -->
                                    <div style="padding:16px;
                                                background:#fff7ed;
                                                border:1px solid #fed7aa;
                                                border-radius:9px;">

                                        <p style="margin:0; color:#9a3412;
                                                  font-size:13px; line-height:1.7;">
                                            <strong>Security notice:</strong>
                                            This password reset link expires in
                                            ${safeExpiry}.
                                        </p>

                                    </div>

                                    <p style="margin-top:25px; font-size:13px;
                                              line-height:1.8; color:#64748b;">
                                        If the button doesn't work, copy and paste
                                        this URL into your browser:
                                    </p>

                                    <p style="word-break:break-all;
                                              font-size:12px; color:#087f5b;">
                                        ${safeUrl}
                                    </p>

                                    <p style="font-size:13px; line-height:1.8;
                                              color:#64748b;">
                                        If you did not request a password reset,
                                        please ignore this email. Your existing
                                        password will remain unchanged.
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
                                        This is an automated security email.
                                        Please do not reply.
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

module.exports = resetPasswordTemplate;
