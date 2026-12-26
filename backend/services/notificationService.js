const Notification = require("../models/Notification");
const User = require("../models/User");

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

const notifyUsersByRole = async (io, role, notificationData) => {
  try {
    const users = await User.find({ role }).select("_id").lean();
    if (!users.length) return [];

    const results = await Promise.allSettled(
      users.map((user) =>
        createNotification(io, {
          ...notificationData,
          recipient: user._id,
        })
      )
    );

    return results
      .filter((r) => r.status === "fulfilled")
      .map((r) => r.value);
  } catch (error) {
    console.error("NOTIFY USERS BY ROLE ERROR:", error);
    return [];
  }
};

module.exports = { createNotification, notifyUsersByRole };
