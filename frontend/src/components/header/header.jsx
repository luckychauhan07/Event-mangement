import { Bell, Search, Menu, LogOut } from "lucide-react";
import { logout } from "../../utils/auth";

const AdminHeader = ({ toggleSidebar }) => {
	const user = JSON.parse(localStorage.getItem("user"));
	return (
		<header className="relative z-20 flex items-center justify-between gap-3 border-b border-blue-200 bg-white/90 px-3 py-3 backdrop-blur sm:px-5 lg:px-6">
			<div className="flex min-w-0 items-center gap-2 sm:gap-4">
				<button
					onClick={toggleSidebar}
					className="rounded-lg border border-transparent p-2 transition hover:border-blue-200 hover:bg-blue-50 lg:hidden"
					aria-label="Open navigation"
				>
					<Menu size={20} />
				</button>
				<div className="flex min-w-0 items-center gap-2">
					<img
						src="/Gemini_Generated_Image_7ed77491ca1261d6.png"
						alt="EaseEvent logo"
						className="h-9 w-9 shrink-0 rounded-lg object-cover shadow-sm sm:h-10 sm:w-10"
					/>

					<span className="truncate text-sm font-semibold tracking-wide text-blue-800 sm:text-base">
						Event Ease
					</span>
					<p className="hidden text-xs font-semibold uppercase tracking-[0.22em] text-slate-400 sm:block">
						{user?.role || "User"} Module
					</p>
				</div>
			</div>

			<div className="flex shrink-0 items-center gap-1 sm:gap-3 lg:gap-4">
				<div className="hidden md:flex items-center border border-blue-200 rounded-xl px-3 py-1.5 bg-blue-50 shadow-sm">
					<Search size={16} className="text-blue-400" />

					<input
						type="text"
						placeholder="Search..."
						className="bg-transparent outline-none text-sm px-2 text-blue-700 placeholder:text-blue-400"
					/>
				</div>

				<button aria-label="Notifications" className="relative rounded-lg border border-transparent p-2 transition hover:border-blue-200 hover:bg-blue-50">
					<Bell size={20} />
				</button>

				<div className="flex items-center gap-2">
					<div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center text-sm shadow-sm">
						{user?.name?.charAt(0) || "A"}
					</div>

					<span className="hidden md:block text-sm font-medium text-blue-700">
						{user?.name || "Adm"}
					</span>
				</div>

				<button
					onClick={logout}
					className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:border-rose-300 hover:bg-rose-100 sm:px-4"
				>
					<LogOut size={16} className="sm:hidden" />
					<span className="hidden sm:inline">Logout</span>
				</button>
			</div>
		</header>
	);
};

export default AdminHeader;
