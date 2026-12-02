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

const weeklyActivitySummaryTemplate = ({
    name,
    weekStart,
    weekEnd,
    reportsSubmitted = 0,
    reportsApproved = 0,
    tasksAssigned = 0,
    tasksCompleted = 0,
    volunteerHours = 0,
    dashboardUrl,
}) => {
    const safeName = escapeHtml(name || "User");
    const safeWeekStart = escapeHtml(weekStart || "Not specified");
    const safeWeekEnd = escapeHtml(weekEnd || "Not specified");

    const safeReportsSubmitted = Number(reportsSubmitted);
    const safeReportsApproved = Number(reportsApproved);
    const safeTasksAssigned = Number(tasksAssigned);
    const safeTasksCompleted = Number(tasksCompleted);
    const safeVolunteerHours = Number(volunteerHours);

    const metrics = [
        safeReportsSubmitted,
        safeReportsApproved,
        safeTasksAssigned,
        safeTasksCompleted,
        safeVolunteerHours,
    ];

    if (metrics.some((value) => !Number.isFinite(value) || value < 0)) {
        throw new Error("Activity summary values must be non-negative numbers.");
    }

    // Validate dashboardUrl against your trusted frontend origin
    // before passing it into this template.
    const safeDashboardUrl = escapeHtml(dashboardUrl || "");

    return {
        subject: "Your GreenVision AI Weekly Activity Summary 🌱",

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Weekly Activity Summary</title>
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
                        Your Weekly Activity Summary
                    </h2>

                    <p style="font-size:15px; line-height:1.7;">
                        Hello <strong>${safeName}</strong>,
                    </p>

                    <p style="font-size:15px; line-height:1.7;">
                        Here's a summary of your activities and contributions
                        on GreenVision AI this week.
                    </p>

                    <div style="background:#f0fdf4;
                                border:1px solid #bbf7d0;
                                border-radius:8px;
                                padding:16px; margin:24px 0;">

                        <p style="margin:0 0 8px; color:#166534;
                                  font-weight:bold;">
                            Reporting Period
                        </p>

                        <p style="margin:0; font-size:14px;">
                            ${safeWeekStart} – ${safeWeekEnd}
                        </p>

                    </div>

                    <h3 style="color:#166534;">
                        Your Activity Statistics
                    </h3>

                    <table style="width:100%; border-collapse:collapse;
                                  margin:18px 0;">

                        <tr>
                            <td style="padding:13px; border-bottom:1px solid #eee;">
                                Reports Submitted
                            </td>
                            <td style="padding:13px; border-bottom:1px solid #eee;
                                       text-align:right; font-weight:bold;">
                                ${safeReportsSubmitted}
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:13px; border-bottom:1px solid #eee;">
                                Reports Approved
                            </td>
                            <td style="padding:13px; border-bottom:1px solid #eee;
                                       text-align:right; font-weight:bold;">
                                ${safeReportsApproved}
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:13px; border-bottom:1px solid #eee;">
                                Tasks Assigned
                            </td>
                            <td style="padding:13px; border-bottom:1px solid #eee;
                                       text-align:right; font-weight:bold;">
                                ${safeTasksAssigned}
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:13px; border-bottom:1px solid #eee;">
                                Tasks Completed
                            </td>
                            <td style="padding:13px; border-bottom:1px solid #eee;
                                       text-align:right; font-weight:bold;">
                                ${safeTasksCompleted}
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:13px; border-bottom:1px solid #eee;">
                                Volunteer Hours
                            </td>
                            <td style="padding:13px; border-bottom:1px solid #eee;
                                       text-align:right; font-weight:bold;">
                                ${safeVolunteerHours}
                            </td>
                        </tr>

                    </table>

                    <div style="background:#f0fdf4; padding:18px;
                                border-radius:8px; margin:24px 0;
                                text-align:center;">

                        <h3 style="color:#166534; margin-top:0;">
                            Every Contribution Counts!
                        </h3>

                        <p style="font-size:14px; line-height:1.7; margin-bottom:0;">
                            Your participation helps bring environmental
                            concerns to attention and supports cleaner,
                            healthier communities.
                        </p>

                    </div>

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
                                    View Your Dashboard
                                </a>
                            </div>
                            `
                            : ""
                    }

                    <p style="font-size:15px; line-height:1.7;">
                        Keep contributing and inspiring positive
                        environmental change!
                    </p>

                    <p style="font-size:15px; margin-top:28px;">
                        Keep making a difference!<br />
                        <strong>Team GreenVision AI</strong>
                    </p>

                </div>

                <div style="background:#f8faf8; padding:18px;
                            text-align:center; font-size:12px; color:#777;">
                    © ${new Date().getFullYear()} GreenVision AI.
                    All rights reserved.
                </div>

            </div>

        </body>
        </html>
        `,
    };
};

module.exports = weeklyActivitySummaryTemplate;
