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

const systemMaintenanceTemplate = ({
    recipientName,
    maintenanceType = "scheduled",
    maintenanceTitle,
    description,
    startTime,
    endTime,
    affectedServices,
    statusPageUrl,
}) => {
    const normalizedType = String(maintenanceType).toLowerCase();

    const allowedTypes = ["scheduled", "completed", "emergency"];

    if (!allowedTypes.includes(normalizedType)) {
        throw new Error("maintenanceType must be scheduled, completed, or emergency.");
    }

    if (!maintenanceTitle || !String(maintenanceTitle).trim()) {
        throw new Error("Maintenance title is required.");
    }

    const safeName = escapeHtml(recipientName || "User");
    const safeTitle = escapeHtml(maintenanceTitle);
    const safeDescription = escapeHtml(description || "We are performing maintenance on GreenVision AI.");
    const safeStartTime = escapeHtml(startTime || "Not specified");
    const safeEndTime = escapeHtml(endTime || "Not specified");

    const services = Array.isArray(affectedServices) ? affectedServices : [];

    const safeServices = services
    .map((service) => escapeHtml(service))
    .map((service) => `<li style="margin:8px 0;">${service}</li>`)
    .join("");

    // Validate statusPageUrl against your trusted frontend origin
    // before passing it into this template.
    const safeStatusPageUrl = escapeHtml(statusPageUrl || "");

    const config = {
        scheduled: {
            subject: "Scheduled maintenance notice – GreenVision AI",
            heading: "Scheduled Maintenance Notice",
            status: "Scheduled",
            color: "#b45309",
            intro: "We would like to inform you about upcoming maintenance on GreenVision AI.",
        },
        emergency: {
            subject: "Important: Emergency maintenance – GreenVision AI",
            heading: "Emergency Maintenance Notice",
            status: "Emergency Maintenance",
            color: "#b91c1c",
            intro: "We are performing emergency maintenance to address a platform issue.",
        },
        completed: {
            subject: "GreenVision AI maintenance completed",
            heading: "Maintenance Completed!",
            status: "Completed",
            color: "#15803d",
            intro: "The scheduled maintenance activity has been marked as completed.",
        },
    };

    const selected = config[normalizedType];

    return {
        subject: selected.subject,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>${selected.heading}</title>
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

                    <h2 style="color:${selected.color}; margin-top:0;">
                        ${selected.heading}
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        ${selected.intro}
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:18px; margin:24px 0;">

                        <p style="margin:0 0 12px; color:#166534;
                                  font-weight:bold;">
                            Maintenance Details
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Title:</strong> ${safeTitle}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Status:</strong>
                            <span style="color:${selected.color};
                                         font-weight:bold;">
                                ${selected.status}
                            </span>
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Start Time:</strong> ${safeStartTime}
                        </p>

                        <p style="margin:8px 0;">
                            <strong>Expected End Time:</strong> ${safeEndTime}
                        </p>

                        <div style="margin-top:16px; padding:14px;
                                    background:#ffffff; border-radius:6px;">
                            <strong>Description:</strong>
                            <p style="margin:8px 0 0; line-height:1.6;">
                                ${safeDescription}
                            </p>
                        </div>

                        ${
                            safeServices.length
                                ? `
                                <div style="margin-top:16px;">
                                    <strong>Affected Services:</strong>
                                    <ul style="padding-left:20px;
                                               line-height:1.6;">
                                        ${safeServices}
                                    </ul>
                                </div>
                                `
                                : ""
                        }

                    </div>

                    <p style="font-size:15px; line-height:1.7;">
                        We apologize for any inconvenience this may cause
                        and appreciate your patience.
                    </p>

                    ${
                        safeStatusPageUrl
                            ? `
                            <div style="text-align:center; margin:28px 0;">
                                <a href="${safeStatusPageUrl}"
                                   style="background:#15803d; color:#ffffff;
                                          padding:13px 26px;
                                          text-decoration:none;
                                          border-radius:6px;
                                          font-weight:bold;
                                          display:inline-block;">
                                    Check Platform Status
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; margin-top:28px;">
                        Thank you for your understanding.<br />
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

module.exports = systemMaintenanceTemplate;
