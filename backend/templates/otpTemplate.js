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

const otpTemplate = ({name, otp, expiresIn = "5 minutes"}) => {
    const safeName = escapeHtml(name);
    const safeExpiry = escapeHtml(expiresIn);

    const normalizedOtp = String(otp ?? "");

    if (!/^\d{6}$/.test(normalizedOtp)) {
        throw new Error("OTP must be exactly 6 digits.");
    }

    return {
        subject: "Your GreenVision AI verification code 🌱",

        html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Email Verification OTP</title>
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
                                        Verify your email address
                                    </h2>

                                    <p style="font-size:15px; line-height:1.7;">
                                        Hello ${safeName},
                                    </p>

                                    <p style="font-size:14px; line-height:1.8;">
                                        Use the verification code below to
                                        verify your email address and continue
                                        using GreenVision AI.
                                    </p>

                                    <!-- OTP -->
                                    <div style="margin:30px 0; padding:25px;
                                                background:#f0fdf4;
                                                border:1px solid #bbf7d0;
                                                border-radius:12px;
                                                text-align:center;">

                                        <p style="margin:0 0 12px;
                                                  color:#166534;
                                                  font-size:12px;
                                                  font-weight:bold;
                                                  text-transform:uppercase;
                                                  letter-spacing:2px;">
                                            Your verification code
                                        </p>

                                        <h1 style="margin:0;
                                                   color:#087f5b;
                                                   font-size:36px;
                                                   letter-spacing:10px;">
                                            ${normalizedOtp}
                                        </h1>

                                        <p style="margin:15px 0 0;
                                                  color:#64748b;
                                                  font-size:12px;">
                                            Valid for ${safeExpiry}
                                        </p>

                                    </div>

                                    <p style="font-size:13px; line-height:1.8;
                                              color:#64748b;">
                                        Enter this code on the GreenVision AI
                                        verification screen to complete
                                        the process.
                                    </p>

                                    <div style="margin-top:20px; padding:15px;
                                                background:#fff7ed;
                                                border:1px solid #fed7aa;
                                                border-radius:9px;">

                                        <p style="margin:0; color:#9a3412;
                                                  font-size:13px; line-height:1.7;">
                                            <strong>Security notice:</strong>
                                            Never share this OTP with anyone.
                                            Our team will never ask you for
                                            your verification code.
                                        </p>

                                    </div>

                                    <p style="margin-top:25px;
                                              font-size:13px;
                                              line-height:1.7;
                                              color:#64748b;">
                                        If you did not request this code,
                                        you can safely ignore this email.
                                    </p>

                                    <p style="font-size:14px;
                                              font-weight:bold;
                                              color:#065f46;">
                                        Team GreenVision AI 🌍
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

module.exports = otpTemplate;