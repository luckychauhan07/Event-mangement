import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { demoLogin, loginUser } from "../services/authServices";

const HOME_BY_ROLE = {
	admin: "/admin",
	teacher: "/teacher",
	student: "/user/dashboard",
};

const DEMO_ROLES = [
	{
		role: "admin",
		label: "Admin",
		icon: "🛡️",
		blurb: "Approve events, oversee users",
	},
	{
		role: "organizer",
		label: "Organizer",
		icon: "🎯",
		blurb: "Create events, manage registrations",
	},
	{
		role: "participant",
		label: "Participant",
		icon: "🎟️",
		blurb: "Discover events and register",
	},
];

// Render's free tier sleeps when idle; show a hint if a request is slow
const SLOW_REQUEST_MS = 4000;

const getErrorMessage = (err, fallback) => {
	if (err.response?.data?.message) return err.response.data.message;
	if (err.code === "ECONNABORTED" || err.message === "Network Error") {
		return "Can't reach the server. It may be waking up, so please try again in a few seconds.";
	}
	return err.message || fallback;
};

const Login = () => {
	const [formData, setFormData] = useState({ email: "", password: "" });
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);
	const [demoLoading, setDemoLoading] = useState("");
	const [slow, setSlow] = useState(false);
	const slowTimer = useRef(null);

	const busy = loading || Boolean(demoLoading);

	const startSlowTimer = () => {
		clearTimeout(slowTimer.current);
		slowTimer.current = setTimeout(() => setSlow(true), SLOW_REQUEST_MS);
	};

	const stopSlowTimer = () => {
		clearTimeout(slowTimer.current);
		setSlow(false);
	};

	useEffect(() => () => clearTimeout(slowTimer.current), []);

	const enterApp = (response) => {
		if (!response?.token || !response?.user) {
			throw new Error("Unexpected response from the server.");
		}

		localStorage.setItem("token", response.token);
		localStorage.setItem("user", JSON.stringify(response.user));

		// Full reload so every layout and route guard re-reads localStorage.
		// replace() keeps the login page out of the back-button history.
		window.location.replace(HOME_BY_ROLE[response.user.role] || "/");
	};

	const handleChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (busy) return;

		setError("");
		setLoading(true);
		startSlowTimer();

		try {
			const response = await loginUser({
				email: formData.email,
				password: formData.password,
			});
			enterApp(response);
		} catch (err) {
			console.error("LOGIN ERROR:", err);
			setError(getErrorMessage(err, "Login failed. Please try again."));
			setLoading(false);
			stopSlowTimer();
		}
	};

	const handleDemoLogin = async (role) => {
		if (busy) return;

		setError("");
		setDemoLoading(role);
		startSlowTimer();

		try {
			const response = await demoLogin(role);
			enterApp(response);
		} catch (err) {
			console.error("DEMO LOGIN ERROR:", err);
			setError(
				getErrorMessage(err, "Demo login failed. Please try again."),
			);
			setDemoLoading("");
			stopSlowTimer();
		}
	};

	return (
		<div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
			{/* Header */}
			<header className="border-b bg-white/80 shadow-sm backdrop-blur">
				<div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
					<Link to="/" className="flex items-center gap-3">
						<img
							src="/logo.png"
							alt="EaseEvent logo"
							className="h-10 w-10 rounded-xl object-cover shadow"
						/>
						<div>
							<div className="font-semibold text-slate-800">
								EaseEvent
							</div>
							<div className="text-xs text-slate-500">
								Campus Event Management
							</div>
						</div>
					</Link>

					<Link
						to="/signup"
						className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:px-4 sm:text-base"
					>
						Sign up
					</Link>
				</div>
			</header>

			{/* Main */}
			<main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
				<div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
					{/* LEFT SIDE (desktop only, so the demo and form stay above the fold on phones) */}
					<div className="hidden bg-gradient-to-br from-blue-50 to-white p-8 md:block lg:p-10">
						<h2 className="mb-4 text-4xl font-bold text-slate-900">
							Welcome back 👋
						</h2>

						<p className="leading-relaxed text-slate-600">
							Log in to access your dashboard, manage events, and
							stay updated with campus activities.
						</p>

						<div className="mt-10 rounded-xl border bg-white p-6 shadow-sm">
							<h4 className="mb-4 font-semibold text-slate-800">
								What you can do
							</h4>

							<ul className="space-y-3 text-sm text-slate-600">
								<li>📅 Create, approve and manage events</li>
								<li>📝 Register solo or as a team</li>
								<li>🔔 Get notifications and announcements</li>
								<li>🏆 Track results and participation</li>
							</ul>
						</div>
					</div>

					{/* RIGHT SIDE */}
					<div className="p-6 sm:p-8 lg:p-10">
						{/* Demo access (first, so it is visible without scrolling) */}
						<section
							aria-labelledby="demo-heading"
							className="mb-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-4"
						>
							<h3
								id="demo-heading"
								className="font-semibold text-slate-800"
							>
								Try the live demo
							</h3>
							<p className="mt-1 text-sm text-slate-600">
								No signup needed. Pick a role to explore with
								sample data.
							</p>

							<div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
								{DEMO_ROLES.map(
									({ role, label, icon, blurb }) => (
										<button
											key={role}
											type="button"
											disabled={busy}
											onClick={() =>
												handleDemoLogin(role)
											}
											aria-busy={demoLoading === role}
											className="flex flex-col items-center rounded-xl border border-blue-200 bg-white px-2 py-3 text-center transition hover:border-blue-400 hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
										>
											<span
												className="text-xl"
												aria-hidden="true"
											>
												{icon}
											</span>
											<span className="mt-1 text-sm font-semibold text-blue-700">
												{demoLoading === role
													? "Opening..."
													: label}
											</span>
											<span className="mt-0.5 text-xs leading-snug text-slate-500">
												{blurb}
											</span>
										</button>
									),
								)}
							</div>

							<p className="mt-3 text-xs text-slate-500">
								Demo data is sample data and resets every night.
								Deleting records and user management are
								disabled.
							</p>
						</section>

						<div className="mb-6 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
							<span className="h-px flex-1 bg-slate-200" />
							or sign in with your account
							<span className="h-px flex-1 bg-slate-200" />
						</div>

						{busy && slow && (
							<div
								role="status"
								className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
							>
								Waking up the server. The first request after a
								quiet period can take up to a minute.
							</div>
						)}

						{error && (
							<div
								role="alert"
								className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
							>
								{error}
							</div>
						)}

						<form onSubmit={handleSubmit} className="space-y-5">
							{/* Email */}
							<div>
								<label
									htmlFor="login-email"
									className="text-sm font-medium text-slate-700"
								>
									Email
								</label>
								<input
									id="login-email"
									type="email"
									name="email"
									value={formData.email}
									onChange={handleChange}
									placeholder="you@college.edu"
									autoComplete="email"
									required
									className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Password with toggle */}
							<div>
								<label
									htmlFor="login-password"
									className="text-sm font-medium text-slate-700"
								>
									Password
								</label>

								<div className="relative">
									<input
										id="login-password"
										type={
											showPassword ? "text" : "password"
										}
										name="password"
										value={formData.password}
										onChange={handleChange}
										placeholder="Enter your password"
										autoComplete="current-password"
										required
										className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2 pr-16 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									/>

									<button
										type="button"
										onClick={() =>
											setShowPassword((prev) => !prev)
										}
										aria-label={
											showPassword
												? "Hide password"
												: "Show password"
										}
										aria-pressed={showPassword}
										className="absolute right-3 top-1/2 -translate-y-1/2 rounded text-sm font-semibold text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
									>
										{showPassword ? "Hide" : "Show"}
									</button>
								</div>
							</div>

							<button
								type="submit"
								disabled={busy}
								className="w-full rounded-xl bg-blue-600 py-2.5 font-semibold text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
							>
								{loading ? "Signing in..." : "Sign In"}
							</button>

							<div className="mt-4 text-center text-sm text-slate-500">
								Don’t have an account?
								<Link
									to="/signup"
									className="ml-1 font-semibold text-blue-600 hover:underline"
								>
									Create one
								</Link>
							</div>
						</form>
					</div>
				</div>
			</main>
		</div>
	);
};

export default Login;
