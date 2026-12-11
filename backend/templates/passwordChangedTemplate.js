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

const passwordChangedTemplate = ({name, email, changedAt, supportEmail}) => {
    const safeName = escapeHtml(name || "User");
    const safeChangedAt = escapeHtml(changedAt || "Recently");
    const safeSupportEmail = escapeHtml(supportEmail || "");

    return {
        subject: "Your GreenVision AI password was changed",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Password Changed</title>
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
                        Password Changed Successfully
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        This email confirms that the password associated
                        with your GreenVision AI account was successfully
                        changed.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Security Activity
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Account:</strong> ${escapeHtml(email || "Your account")}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Activity:</strong> Password changed
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Date and Time:</strong> ${safeChangedAt}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Status:</strong>
                            <span style="color:#15803d; font-weight:bold;">
                                Successful
                            </span>
                        </p>

                    </div>

                    <div style="background:#fff7ed;
                                border:1px solid #fed7aa;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 10px; color:#9a3412;
                                  font-weight:bold;">
                            Didn't make this change?
                        </p>

                        <p style="margin:0; font-size:14px;
                                  line-height:1.7;">
                            If you did not change your password, your
                            account may be at risk. Contact our support
                            team immediately and secure your account.
                        </p>

                        ${
                            safeSupportEmail
                                ? `
                                <p style="margin:12px 0 0; font-size:14px;">
                                    Support:
                                    <a href="mailto:${safeSupportEmail}"
                                       style="color:#15803d;">
                                        ${safeSupportEmail}
                                    </a>
                                </p>
                                `
                                : ""
                        }

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        For your security, never share your password or
                        verification codes with anyone.
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Stay secure,<br />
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

module.exports = passwordChangedTemplate;
