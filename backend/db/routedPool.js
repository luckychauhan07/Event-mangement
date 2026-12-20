const { AsyncLocalStorage } = require("node:async_hooks");
const { Pool } = require("pg");

const demoContext = new AsyncLocalStorage();

function createDemoPool(demoUrlString, mainPool) {
	if (!demoUrlString) return null;

	let url;
	try {
		url = new URL(demoUrlString);
	} catch {
		console.error(
			"DEMO_DATABASE_URL is not a valid URL. Demo database access is disabled.",
		);
		return null;
	}

	const demoPool = new Pool({
		user: decodeURIComponent(url.username),
		password: decodeURIComponent(url.password),
		database: decodeURIComponent(url.pathname.slice(1)) || "postgres",
		host: url.hostname,
		port: Number(url.port) || 5432,
		options: "-c search_path=demo_app",
		family: mainPool.options?.family,
		ssl: mainPool.options?.ssl ?? { rejectUnauthorized: false },
		max: 5,
	});

	demoPool.on("error", (err) => {
		console.error("Demo pool error:", err.message);
	});

	return demoPool;
}

function buildRoutedPool(mainPool, demoUrlString) {
	const demoPool = createDemoPool(demoUrlString, mainPool);

	const pickPool = () => {
		if (!demoContext.getStore()?.demo) return mainPool;
		if (!demoPool) {
			throw new Error("Demo database is not configured (DEMO_DATABASE_URL).");
		}
		return demoPool;
	};

	return new Proxy(mainPool, {
		get(target, property) {
			if (property === "query" || property === "connect") {
				return (...args) => {
					try {
						return pickPool()[property](...args);
					} catch (err) {
						return Promise.reject(err);
					}
				};
			}
			if (property === "demoPool") return demoPool;
			if (property === "mainPool") return target;

			const value = Reflect.get(target, property, target);
			return typeof value === "function" ? value.bind(target) : value;
		},
	});
}

module.exports = { buildRoutedPool, demoContext };
