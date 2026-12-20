const jwt = require("jsonwebtoken");

const READ_ONLY_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function demoGuard(req, res, next) {
	const method = req.method.toUpperCase();
	if (READ_ONLY_METHODS.has(method)) return next();

	return res.status(403).json({
		success: false,
		demo: true,
		readOnly: true,
		message:
			"Demo accounts are read-only and are not authorized to create, update, or delete data. Sign in with a regular account to make changes.",
	});
}

demoGuard.rejectDemoToken = (req, res, next) => {
	const header = req.headers.authorization;
	if (!header || typeof header !== "string") return next();

	const parts = header.split(" ");
	const token =
		parts.length === 2 && /^Bearer$/i.test(parts[0]) ? parts[1] : header;
	if (!token || token === "undefined" || token === "null") return next();

	let decoded;
	try {
		decoded = jwt.verify(token, process.env.JWT_SECRET);
	} catch {
		return next();
	}

	if (decoded.isDemo === true) return demoGuard(req, res, next);
	return next();
};

module.exports = demoGuard;
