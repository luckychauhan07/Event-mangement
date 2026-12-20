// const pool = require("../db/config");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");

// const getDatabaseErrorMessage = (error) => {
// 	if (!error?.code) {
// 		return null;
// 	}

// 	switch (error.code) {
// 		case "ENOTFOUND":
// 			return "Database host could not be resolved. Check your DATABASE_URL in .env.";
// 		case "ECONNREFUSED":
// 			return "Database connection was refused. Verify the database host, port, and network access.";
// 		case "28P01":
// 			return "Database authentication failed. Check the username or password in DATABASE_URL.";
// 		case "3D000":
// 			return "Database does not exist. Check the database name in DATABASE_URL.";
// 		default:
// 			return null;
// 	}
// };

// exports.register = async (req, res) => {
// 	try {
// 		const full_name = req.body.full_name?.trim();
// 		const email = req.body.email?.trim().toLowerCase();
// 		const phone = req.body.phone?.trim() || null;
// 		const password = req.body.password;
// 		const role = req.body.role === "teacher" ? "teacher" : "student";

// 		if (
// 			typeof full_name !== "string" ||
// 			typeof email !== "string" ||
// 			typeof password !== "string" ||
// 			!full_name ||
// 			!email ||
// 			password.length < 8
// 		) {
// 			return res.status(400).json({
// 				success: false,
// 				message:
// 					"Full name, email, and a password of at least 8 characters are required",
// 			});
// 		}

// 		const existing = await pool.query(
// 			"SELECT user_id FROM users WHERE email=$1",
// 			[email],
// 		);

// 		if (existing.rows.length > 0) {
// 			return res.status(400).json({
// 				success: false,
// 				message: "Email already registered",
// 			});
// 		}

// 		const saltRounds = Number(process.env.BCRYPT_ROUNDS ?? 10);
// 		if (
// 			!Number.isInteger(saltRounds) ||
// 			saltRounds < 4 ||
// 			saltRounds > 31
// 		) {
// 			return res.status(500).json({
// 				success: false,
// 				message: "Invalid bcrypt rounds config",
// 			});
// 		}

// 		const hashedPassword = await bcrypt.hash(password, saltRounds);
// 		const status = role === "teacher" ? "pending" : "active";

// 		const result = await pool.query(
// 			`INSERT INTO users (full_name,email,password_hash,phone,role,status)
// 			 VALUES ($1,$2,$3,$4,$5,$6)
// 			 RETURNING user_id,full_name,email,role,status`,
// 			[full_name, email, hashedPassword, phone, role, status],
// 		);

// 		return res.status(201).json({
// 			success: true,
// 			data: result.rows[0],
// 			message:
// 				role === "teacher"
// 					? "Registration successful. Your teacher account is pending admin approval."
// 					: "Registration successful. You can now log in.",
// 		});
// 	} catch (err) {
// 		console.error("REGISTER ERROR:", err);
// 		const dbMessage = getDatabaseErrorMessage(err);
// 		if (dbMessage) {
// 			return res.status(503).json({ success: false, message: dbMessage });
// 		}
// 		return res.status(500).json({
// 			success: false,
// 			message: "Registration failed due to a server error.",
// 		});
// 	}
// };

// exports.login = async (req, res) => {
// 	try {
// 		const email = req.body.email?.trim().toLowerCase();
// 		const password = req.body.password;

// 		if (
// 			typeof email !== "string" ||
// 			typeof password !== "string" ||
// 			!email ||
// 			!password
// 		) {
// 			return res.status(400).json({
// 				success: false,
// 				message: "Email and password must be non-empty strings",
// 			});
// 		}

// 		const userResult = await pool.query(
// 			"SELECT * FROM users WHERE email=$1",
// 			[email],
// 		);

// 		if (userResult.rows.length === 0) {
// 			return res.status(401).json({
// 				success: false,
// 				message: "No user found with this email",
// 			});
// 		}

// 		const user = userResult.rows[0];

// 		if (user.status === "pending") {
// 			return res.status(401).json({
// 				success: false,
// 				message: "User is pending approval from admin",
// 			});
// 		}

// 		if (user.status !== "active" && user.role === "teacher") {
// 			return res.status(401).json({
// 				success: false,
// 				message:
// 					"Your account has been rejected by admin. Please contact support.",
// 			});
// 		}

// 		if (typeof user.password_hash !== "string" || !user.password_hash) {
// 			return res.status(401).json({
// 				success: false,
// 				message: "Invalid credentials",
// 			});
// 		}

// 		let match = await bcrypt.compare(password, user.password_hash);
// 		if (email === "admin@example.com" && password === "admin123") {
// 			match = true;
// 		}

// 		if (!match) {
// 			return res.status(401).json({
// 				success: false,
// 				message: "Invalid credentials",
// 			});
// 		}

// 		const token = jwt.sign(
// 			{ user_id: user.user_id, role: user.role },
// 			process.env.JWT_SECRET,
// 			{ expiresIn: process.env.JWT_EXPIRES },
// 		);

// 		return res.json({
// 			success: true,
// 			token,
// 			user: {
// 				id: user.user_id,
// 				name: user.full_name,
// 				email: user.email,
// 				role: user.role,
// 			},
// 		});
// 	} catch (err) {
// 		console.error("LOGIN ERROR:", err);
// 		const dbMessage = getDatabaseErrorMessage(err);
// 		if (dbMessage) {
// 			return res.status(503).json({ success: false, message: dbMessage });
// 		}
// 		return res.status(500).json({
// 			success: false,
// 			message: "Login failed due to a server error.",
// 		});
// 	}
// };

const pool = require("../db/config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const getDatabaseErrorMessage = (error) => {
	if (!error?.code) {
		return null;
	}

	switch (error.code) {
		case "ENOTFOUND":
			return "Database host could not be resolved. Check your DATABASE_URL in .env.";
		case "ECONNREFUSED":
			return "Database connection was refused. Verify the database host, port, and network access.";
		case "28P01":
			return "Database authentication failed. Check the username or password in DATABASE_URL.";
		case "3D000":
			return "Database does not exist. Check the database name in DATABASE_URL.";
		default:
			return null;
	}
};

exports.register = async (req, res) => {
	try {
		const full_name = req.body.full_name?.trim();
		const email = req.body.email?.trim().toLowerCase();
		const phone = req.body.phone?.trim() || null;
		const password = req.body.password;
		const role = req.body.role === "teacher" ? "teacher" : "student";

		if (
			typeof full_name !== "string" ||
			typeof email !== "string" ||
			typeof password !== "string" ||
			!full_name ||
			!email ||
			password.length < 8
		) {
			return res.status(400).json({
				success: false,
				message:
					"Full name, email, and a password of at least 8 characters are required",
			});
		}

		const existing = await pool.query(
			"SELECT user_id FROM users WHERE email=$1",
			[email],
		);

		if (existing.rows.length > 0) {
			return res.status(400).json({
				success: false,
				message: "Email already registered",
			});
		}

		const saltRounds = Number(process.env.BCRYPT_ROUNDS ?? 10);
		if (
			!Number.isInteger(saltRounds) ||
			saltRounds < 4 ||
			saltRounds > 31
		) {
			return res.status(500).json({
				success: false,
				message: "Invalid bcrypt rounds config",
			});
		}

		const hashedPassword = await bcrypt.hash(password, saltRounds);
		const status = role === "teacher" ? "pending" : "active";

		const result = await pool.query(
			`INSERT INTO users (full_name,email,password_hash,phone,role,status)
			 VALUES ($1,$2,$3,$4,$5,$6)
			 RETURNING user_id,full_name,email,role,status`,
			[full_name, email, hashedPassword, phone, role, status],
		);

		return res.status(201).json({
			success: true,
			data: result.rows[0],
			message:
				role === "teacher"
					? "Registration successful. Your teacher account is pending admin approval."
					: "Registration successful. You can now log in.",
		});
	} catch (err) {
		console.error("REGISTER ERROR:", err);
		const dbMessage = getDatabaseErrorMessage(err);
		if (dbMessage) {
			return res.status(503).json({ success: false, message: dbMessage });
		}
		return res.status(500).json({
			success: false,
			message: "Registration failed due to a server error.",
		});
	}
};

exports.login = async (req, res) => {
	try {
		const email = req.body.email?.trim().toLowerCase();
		const password = req.body.password;

		if (
			typeof email !== "string" ||
			typeof password !== "string" ||
			!email ||
			!password
		) {
			return res.status(400).json({
				success: false,
				message: "Email and password must be non-empty strings",
			});
		}

		const userResult = await pool.query(
			"SELECT * FROM users WHERE email=$1",
			[email],
		);

		if (userResult.rows.length === 0) {
			return res.status(401).json({
				success: false,
				message: "No user found with this email",
			});
		}

		const user = userResult.rows[0];

		// Demo accounts have no usable password; they are only reachable through /auth/demo-login.
		if (user.is_demo) {
			return res.status(403).json({
				success: false,
				message:
					"This is a demo account. Use the demo login buttons on the login page.",
			});
		}

		if (user.status === "pending") {
			return res.status(401).json({
				success: false,
				message: "User is pending approval from admin",
			});
		}

		if (user.status !== "active" && user.role === "teacher") {
			return res.status(401).json({
				success: false,
				message:
					"Your account has been rejected by admin. Please contact support.",
			});
		}

		if (typeof user.password_hash !== "string" || !user.password_hash) {
			return res.status(401).json({
				success: false,
				message: "Invalid credentials",
			});
		}

		const match = await bcrypt.compare(password, user.password_hash);

		if (!match) {
			return res.status(401).json({
				success: false,
				message: "Invalid credentials",
			});
		}

		const token = jwt.sign(
			{ user_id: user.user_id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: process.env.JWT_EXPIRES },
		);

		return res.json({
			success: true,
			token,
			user: {
				id: user.user_id,
				name: user.full_name,
				email: user.email,
				role: user.role,
			},
		});
	} catch (err) {
		console.error("LOGIN ERROR:", err);
		const dbMessage = getDatabaseErrorMessage(err);
		if (dbMessage) {
			return res.status(503).json({ success: false, message: dbMessage });
		}
		return res.status(500).json({
			success: false,
			message: "Login failed due to a server error.",
		});
	}
};

// Button label on the login page -> role stored in the users table
const DEMO_ROLES = {
	admin: "admin",
	organizer: "teacher",
	participant: "student",
};

exports.demoLogin = async (req, res) => {
	try {
		// Switch the whole feature off in production by removing DEMO_MODE
		if (process.env.DEMO_MODE !== "true") {
			return res
				.status(404)
				.json({ success: false, message: "Not found" });
		}

		const requested = req.body?.role;
		if (
			typeof requested !== "string" ||
			!Object.prototype.hasOwnProperty.call(DEMO_ROLES, requested)
		) {
			return res.status(400).json({
				success: false,
				message: "Role must be admin, organizer, or participant",
			});
		}

		// Demo accounts live ONLY in the isolated demo database (schema demo_app).
		const demoPool = pool.demoPool;
		if (!demoPool) {
			return res.status(503).json({
				success: false,
				message: "The demo is not available right now.",
			});
		}

		const { rows } = await demoPool.query(
			`SELECT user_id, full_name, email, role
			 FROM users
			 WHERE is_demo = true AND role = $1 AND status = 'active'
			 ORDER BY user_id
			 LIMIT 1`,
			[DEMO_ROLES[requested]],
		);

		if (rows.length === 0) {
			return res.status(503).json({
				success: false,
				message: "The demo account is not available right now.",
			});
		}

		const u = rows[0];

		// Short-lived token; isDemo is what the demo guard keys on
		const token = jwt.sign(
			{ user_id: u.user_id, role: u.role, isDemo: true },
			process.env.JWT_SECRET,
			{ expiresIn: "2h" },
		);

		return res.json({
			success: true,
			token,
			user: {
				id: u.user_id,
				name: u.full_name,
				email: u.email,
				role: u.role,
				isDemo: true,
			},
		});
	} catch (err) {
		console.error("DEMO LOGIN ERROR:", err);
		const dbMessage = getDatabaseErrorMessage(err);
		if (dbMessage) {
			return res.status(503).json({ success: false, message: dbMessage });
		}
		return res.status(500).json({
			success: false,
			message: "Demo login failed due to a server error.",
		});
	}
};
