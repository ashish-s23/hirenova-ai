const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const companyRoutes = require("./routes/companyRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const profileRoutes = require("./routes/profileRoutes");
const aiRoutes = require("./routes/aiRoutes");
const adminRoutes = require("./routes/adminRoutes");

const {
    apiLimiter,
    authLimiter,
    aiLimiter
} = require("./middleware/rateLimiter");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

app.disable("x-powered-by");

if (process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
}

app.use(helmet());

const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
)
    .split(",")
    .map(url => url.trim())
    .filter(Boolean);

app.use(cors({

    origin: (origin, callback) => {

        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error("Origin not allowed");
        error.status = 403;

        callback(error);
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {

    res.json({
        message: "HireNova AI API is running"
    });
});

app.get("/api/health", (req, res) => {

    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? "healthy" : "unavailable",
        database: connected ? "connected" : "disconnected"
    });
});

app.use(notFound);

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

console.log({
    authRoutes: typeof authRoutes,
    companyRoutes: typeof companyRoutes,
    jobRoutes: typeof jobRoutes,
    applicationRoutes: typeof applicationRoutes,
    profileRoutes: typeof profileRoutes,
    aiRoutes: typeof aiRoutes,
    adminRoutes: typeof adminRoutes,
    apiLimiter: typeof apiLimiter,
    authLimiter: typeof authLimiter,
    aiLimiter: typeof aiLimiter,
    notFound: typeof notFound,
    errorHandler: typeof errorHandler
});

app.use("/api/auth", authRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/job", jobRoutes);
app.use("/api/application", applicationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);
console.log("apiLimiter:", typeof apiLimiter);
console.log("authLimiter:", typeof authLimiter);
console.log("aiLimiter:", typeof aiLimiter);

console.log("notFound:", typeof notFound);
console.log("errorHandler:", typeof errorHandler);

app.use(notFound);
app.use(errorHandler);

module.exports = app;