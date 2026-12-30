const express = require("express");
const dotenv = require("dotenv");
const http = require("http");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDb = require("./config/db.js");

dotenv.config();

const app = express();
app.disable("x-powered-by");

// Basic security headers
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
});

// Lightweight in-memory rate limiter for auth routes
const authRateWindowMs = 15 * 60 * 1000;
const authRateMax = 30;
const authHits = new Map();
const authRateLimiter = (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const record = authHits.get(key);
    if (!record || now > record.resetAt) {
        authHits.set(key, {count: 1, resetAt: now + authRateWindowMs});
        return next();
    }
    if (record.count >= authRateMax) {
        return res.status(429).json({
            success: false,
            message: "Too many authentication attempts. Please try again later.",
        });
    }
    record.count += 1;
    return next();
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

const allowedOrigins = process.env.FRONTEND_URL.split(",").map((origin) => origin.trim());

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// Routes
const reportRoutes = require("./routes/reportRoutes.js");
const governmentRoutes = require("./routes/GovernmentRoutes.js");
const cleanupRoutes = require("./routes/cleanupRoutes.js");
const analyzeRoute = require("./routes/visionRoutes.js");
const volunteerRoutes = require("./routes/volunteerRoutes.js");
const rewardRoutes = require("./routes/rewardRoutes.js");
const authRoutes = require("./routes/authRoutes.js");
const notificationRoutes = require("./routes/notificationRoutes.js");

// Socket.IO
const {initializeSocket} = require("./sockets/socket.js");

// Create HTTP server ONLY ONCE
const server = http.createServer(app);

// Initialize Socket.IO on the same HTTP server
const io = initializeSocket(server);

// Make Socket.IO accessible inside controllers
app.set("io", io);

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({status: "ok"});
});

// Rate-limit sensitive auth endpoints
app.use(["/login", "/signup", "/reset-password", "/verifyOtp", "/send-mobile-otp", "/verify-mobile-otp"], authRateLimiter);

// Register routes
app.use("/", authRoutes);
app.use("/government", governmentRoutes);
app.use("/reports", reportRoutes);
app.use("/analyzeReport", analyzeRoute);
app.use("/volunteer", cleanupRoutes);
app.use("/volunteerProfile", volunteerRoutes);
app.use("/rewards", rewardRoutes);
app.use("/notifications", notificationRoutes);

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err.message);
    return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
    });
});

// Start application
const startServer = async () => {
    try {
        // Connect to MongoDB only once
        await connectDb();

        const PORT = process.env.PORT || 5001;

        server.listen(PORT, () => {
            console.log("----------------------------------");
            console.log("GreenVision AI Backend Started");
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO initialized successfully");
            console.log("MongoDB connected successfully");
            console.log("----------------------------------");
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
