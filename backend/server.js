// Load environment variables FIRST
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, ".env") });

// EXTERNAL MODULES
const express = require("express");
const cors = require("cors");

// INTERNAL MODULES
const eventRouter = require("./routes/event");
const authRouter = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes"); // Import user routes
const userEventRoutes = require("./routes/userEventRoutes"); // Import user event routes
const notificationRouter = require("./routes/notificationRoutes"); // Added for notifications
const healthRouter = require("./routes/healthRoutes");

const PORT = process.env.PORT || 3000;

const app = express();
const normalizeOrigin = (value) => {
	try {
		return new URL(value.trim()).origin;
	} catch {
		return null;
	}
};

// FRONTEND_URLS accepts a comma-separated list, which supports production,
// custom-domain, and preview origins without allowing every website.
const configuredOrigins = [
	process.env.FRONTEND_URL,
	...(process.env.FRONTEND_URLS || "").split(","),
].map((value) => normalizeOrigin(value || "")).filter(Boolean);

const allowedOrigins = new Set([
	"http://localhost:5173",
	"https://easeevent-frontend-two.vercel.app",
	...configuredOrigins,
]);

app.use((req, res, next) => {
	const origin = req.get("Origin");
	if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
		return next();
	}

	console.warn(`Blocked request from unconfigured origin: ${origin}`);
	return res.status(403).json({ message: "Origin not allowed" });
});

app.use(
	cors({
		origin: (origin, callback) => {
			return callback(null, !origin || allowedOrigins.has(normalizeOrigin(origin)));
		},
		credentials: true,
	}),
);

app.use(express.json()); // for parsing application/json

app.use(express.urlencoded({ extended: true })); // for parsing application/x-w-form-urlencoded

app.use((req, res, next) => {
	console.log(`${req.method} ${req.url}`);
	// Avoid logging sensitive body content in production
	if (process.env.NODE_ENV !== "production") {
		console.log("Body:", req.body);
	}
	next();
});

// --- API ROUTES ---
app.use("/health", healthRouter);
app.use("/admin", adminRoutes);
app.use("/event", eventRouter);
app.use("/auth", authRouter);
app.use("/api/user/events", userEventRoutes); // Mount user event routes (MUST be before /api/user)
app.use("/api/user", userRoutes); // Mount user profile/registration routes
app.use("/notifications", notificationRouter);

app.listen(PORT, () => {
	console.log("server is running at the port ", PORT);
});
