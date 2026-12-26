const Notification = require("../models/Notification");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const newNotificationTemplate = require("../templates/newNotificationTemplate");

const createNotification = async (io, notificationData) => {
  try {
    const notification = await Notification.create(notificationData);

    if (io && notification.recipient) {
      const recipientRoom = `user:${notification.recipient.toString()}`;
      io.to(recipientRoom).emit("notification:new", notification.toObject());
    }

    return notification;
  } catch (error) {
    console.error("NOTIFICATION SERVICE ERROR:", error);
    throw error;
  }
};

const sendNotificationEmailForUser = async (
  recipientOrId,
  { title, message, type = "Platform Update", actionUrl, actionText }
) => {
  try {
    let user = recipientOrId;
    if (!user || typeof user !== "object" || !user.email) {
      const userId = user?._id || user;
      if (!userId) return;
      user = await User.findById(userId).select("name email").lean();
    }
    if (!user?.email) return;

    const { subject, html } = newNotificationTemplate({
      recipientName: user.name,
      title,
      message,
      notificationType: type,
      actionUrl: actionUrl || process.env.FRONTEND_URL || "",
      actionText: actionText || "Open Dashboard",
      sentAt: new Date().toLocaleString("en-IN"),
    });

    await sendEmail(user.email, subject, html);
  } catch (error) {
    console.error("NOTIFICATION EMAIL ERROR:", error.message);
  }
};

const notifyUsersByRole = async (io, role, notificationData, options = { sendEmail: true }) => {
  try {
    const users = await User.find({ role }).select("_id name email").lean();
    if (!users.length) return [];

    const dashboardPath = role === "government" ? "/government-page" : "/user-home-page";
    const defaultActionUrl = process.env.FRONTEND_URL
      ? `${process.env.FRONTEND_URL}${dashboardPath}`
      : "";

    const results = await Promise.allSettled(
      users.map(async (user) => {
        const notification = await createNotification(io, {
          ...notificationData,
          recipient: user._id,
        });

        if (options?.sendEmail !== false && user.email) {
          await sendNotificationEmailForUser(user, {
            title: notificationData.title,
            message: notificationData.message,
            type: notificationData.type,
            actionUrl: options?.actionUrl || defaultActionUrl,
            actionText: options?.actionText || "View in Dashboard",
          });
        }

        return notification;
      })
    );

    return results
      .filter((r) => r.status === "fulfilled")
      .map((r) => r.value);
  } catch (error) {
    console.error("NOTIFY USERS BY ROLE ERROR:", error);
    return [];
  }
};

module.exports = { createNotification, notifyUsersByRole, sendNotificationEmailForUser };
