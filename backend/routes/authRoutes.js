const express = require("express");
const authRouter = express.Router();
const authController = require("../controllers/authController");
const demoGuard = require("../middlewares/demoGuard");

authRouter.post("/register", demoGuard.rejectDemoToken, authController.register);
authRouter.post("/login", authController.login);
authRouter.post("/demo-login", authController.demoLogin);

module.exports = authRouter;
