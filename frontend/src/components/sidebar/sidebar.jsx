import { NavLink, useLocation } from "react-router-dom";
import { X } from "lucide-react";

const Sidebar = ({ sidebarOpen, closeSidebar, menu, role }) => {
	const location = useLocation();
	const navItem =
		"flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-blue-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";
	return (
		<>
			{/* Mobile Overlay */}
			{sidebarOpen && (
				<div
					className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden"
					onClick={closeSidebar}
					aria-hidden="true"
				/>
			)}

			<aside
				className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-72 max-w-[calc(100vw-2rem)] flex-col overflow-y-auto bg-gradient-to-b from-blue-800 via-blue-900 to-slate-950 p-4 text-white shadow-2xl transition-transform duration-200 sm:p-6 lg:sticky lg:top-0 lg:h-full lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
			>
				<div className="mb-7 flex items-center justify-between gap-3 px-2">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200/70">EaseEvent</p>
						<h2 className="mt-1 text-lg font-semibold">{role} workspace</h2>
					</div>
					<button
						type="button"
						onClick={closeSidebar}
						className="rounded-lg p-2 text-blue-100 transition hover:bg-white/10 lg:hidden"
						aria-label="Close navigation"
					>
						<X size={20} />
					</button>
				</div>
				<nav aria-label={`${role} navigation`} className="flex flex-col gap-1.5">
					{menu.map((item, index) => {
						const Icon = item.icon;

						return (
							<NavLink
								key={index}
								to={item.path}
								end={item.end}
								className={({ isActive }) =>
									`${navItem} ${isActive || item.activePaths?.includes(location.pathname) ? "bg-white/15 text-white shadow-sm" : ""}`
								}
							>
								{Icon ? <Icon size={18} className="shrink-0 opacity-80" /> : null}
								{item.title}
							</NavLink>
						);
					})}
				</nav>
			</aside>
		</>
	);
};

export default Sidebar;
