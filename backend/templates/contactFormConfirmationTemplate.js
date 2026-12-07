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

const contactFormConfirmationTemplate = ({name, subject, category, ticketId, submittedAt}) => {
    const safeName = escapeHtml(name || "User");
    const safeSubject = escapeHtml(subject || "General Inquiry");
    const safeCategory = escapeHtml(category || "General");
    const safeTicketId = escapeHtml(ticketId || "Not available");
    const safeSubmittedAt = escapeHtml(submittedAt || "Recently");

    return {
        subject: "We've received your message – GreenVision AI",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Message Received</title>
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
                        We've Received Your Message!
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for contacting GreenVision AI.
                        Your message has been successfully submitted
                        and received by our team.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Submission Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Ticket ID:</strong> ${safeTicketId}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Subject:</strong> ${safeSubject}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Category:</strong> ${safeCategory}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Submitted At:</strong> ${safeSubmittedAt}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Status:</strong>
                            <span style="color:#15803d; font-weight:bold;">
                                Received
                            </span>
                        </p>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        Our team can now review your submission.
                        If additional information is needed, we may
                        contact you using the email address you provided.
                    </p>

                    <p style="font-size:14px; line-height:1.7; color:#666;">
                        Please keep your ticket ID for future reference
                        when contacting our support team.
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Thank you for reaching out!<br />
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

module.exports = contactFormConfirmationTemplate;
