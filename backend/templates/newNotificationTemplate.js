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

const newNotificationTemplate = ({
    recipientName,
    title,
    message,
    notificationType = "Platform Update",
    actionText,
    actionUrl,
    sentAt,
}) => {
    if (!title || !String(title).trim()) {
        throw new Error("Notification title is required.");
    }

    if (!message || !String(message).trim()) {
        throw new Error("Notification message is required.");
    }

    const safeName = escapeHtml(recipientName || "User");
    const safeTitle = escapeHtml(title);
    const safeMessage = escapeHtml(message);
    const safeType = escapeHtml(notificationType);
    const safeActionText = escapeHtml(actionText || "View Details");
    const safeSentAt = escapeHtml(sentAt || "Recently");

    // Validate actionUrl against your trusted frontend origin
    // before passing it into this template.
    const safeActionUrl = escapeHtml(actionUrl || "");

    return {
        subject: `${String(notificationType)}: ${String(title)}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>${safeTitle}</title>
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

                    <p style="display:inline-block; background:#dcfce7;
                              color:#166534; padding:6px 12px;
                              border-radius:20px; font-size:12px;
                              font-weight:bold; margin-top:0;">
                        ${safeType}
                    </p>

                    <h2 style="color:#15803d; margin-top:12px;">
                        ${safeTitle}
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:20px; margin:24px 0;">

                        <p style="font-size:15px; line-height:1.8;
                                  margin:0; color:#333333;">
                            ${safeMessage}
                        </p>

                    </div>

                    <p style="font-size:13px; color:#777;">
                        Notification received: ${safeSentAt}
                    </p>

                    ${
                        safeActionUrl
                            ? `
                            <div style="text-align:center; margin:28px 0;">
                                <a href="${safeActionUrl}"
                                   style="background:#15803d; color:#ffffff;
                                          padding:13px 26px;
                                          text-decoration:none;
                                          border-radius:6px;
                                          font-weight:bold;
                                          display:inline-block;">
                                    ${safeActionText}
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for being part of our mission to build
                        cleaner and healthier communities.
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

module.exports = newNotificationTemplate;
