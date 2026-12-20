const express = require("express");
const pool = require("../db/config");

const router = express.Router();

router.get("/", async (req, res) => {
	const checkedAt = new Date().toISOString();

	try {
		await pool.query({
			text: "SELECT 1",
			query_timeout: 5000,
		});

		return res.status(200).json({
			success: true,
			status: "ok",
			service: "easeevent-api",
			checks: { database: "ok" },
			checkedAt,
		});
	} catch (err) {
		console.error("HEALTH CHECK DATABASE ERROR:", err.message);
		return res.status(503).json({
			success: false,
			status: "error",
			service: "easeevent-api",
			checks: { database: "error" },
			checkedAt,
		});
	}
});

module.exports = router;
