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

const contactFormAdminTemplate = ({senderName, senderEmail, subject, category, message, submittedAt, dashboardUrl}) => {
    if (!senderEmail || !String(senderEmail).trim()) {
        throw new Error("Sender email is required.");
    }

    if (!message || !String(message).trim()) {
        throw new Error("Contact message is required.");
    }

    const safeName = escapeHtml(senderName || "Anonymous User");
    const safeEmail = escapeHtml(senderEmail);
    const safeSubject = escapeHtml(subject || "General Inquiry");
    const safeCategory = escapeHtml(category || "General");
    const safeMessage = escapeHtml(message);
    const safeSubmittedAt = escapeHtml(submittedAt || "Recently");

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: `New Contact Form Submission: ${String(subject || "General Inquiry")}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>New Contact Form Submission</title>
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
                        Administration Notification
                    </p>
                </div>

                <div style="padding:32px; color:#333333;">

                    <h2 style="color:#15803d; margin-top:0;">
                        New Contact Form Submission
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        A user has submitted a new contact or support
                        request through the GreenVision AI platform.
                        Please review the details below.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Sender Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Name:</strong> ${safeName}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Email:</strong> ${safeEmail}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Category:</strong> ${safeCategory}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Subject:</strong> ${safeSubject}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Submitted At:</strong> ${safeSubmittedAt}
                        </p>

                        <div style="margin-top:18px; padding:16px;
                                    background:#ffffff; border-radius:6px;">

                            <strong>Message:</strong>

                            <p style="margin:10px 0 0; line-height:1.7;
                                      white-space:pre-wrap;">
                                ${safeMessage}
                            </p>

                        </div>

                    </div>

                    <p style="font-size:14px; line-height:1.7; color:#555;">
                        Please review this submission and respond to
                        the sender if necessary.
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
                                    Open Admin Dashboard
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; margin-top:28px;">
                        Regards,<br />
                        <strong>GreenVision AI Notification System</strong>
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

module.exports = contactFormAdminTemplate;
