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

const volunteerRejectionTemplate = ({name, email, rejectionReason, rejectedAt, supportEmail}) => {
    if (!rejectionReason || !String(rejectionReason).trim()) {
        throw new Error("A rejection reason is required.");
    }

    const safeName = escapeHtml(name || "Applicant");
    const safeEmail = escapeHtml(email || "");
    const safeReason = escapeHtml(rejectionReason);
    const safeRejectedAt = escapeHtml(rejectedAt || "Recently");
    const safeSupportEmail = escapeHtml(supportEmail || "");

    return {
        subject: "Update regarding your GreenVision AI volunteer application",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Volunteer Application Update</title>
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

                    <h2 style="color:#b45309; margin-top:0;">
                        Volunteer Application Update
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Thank you for your interest in joining the
                        GreenVision AI volunteer community.
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        After reviewing your application, we regret to
                        inform you that it has not been approved at
                        this time.
                    </p>

                    <div style="background:#fff7ed;
                                border:1px solid #fed7aa;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#9a3412;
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
                            <strong>Reviewed At:</strong> ${safeRejectedAt}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Status:</strong>
                            <span style="color:#b45309; font-weight:bold;">
                                Not Approved
                            </span>
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Reason:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeReason}
                            </p>
                        </div>

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        We appreciate your willingness to contribute to
                        environmental improvement. If you believe this
                        decision was made in error or need clarification,
                        please contact our support team.
                    </p>

                    ${
                        safeSupportEmail
                            ? `
                            <p style="font-size:14px; line-height:1.7;">
                                Support:
                                <a href="mailto:${safeSupportEmail}"
                                   style="color:#15803d;">
                                    ${safeSupportEmail}
                                </a>
                            </p>
                            `
                            : ""
                    }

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

module.exports = volunteerRejectionTemplate;
