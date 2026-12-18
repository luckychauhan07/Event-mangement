import { Outlet } from "react-router-dom";
import AdminHeader from "../components/header/header";
import { useState } from "react";
import { adminMenu } from "../utils/sidebarMenu";
import Sidebar from "../components/sidebar/sidebar";

const AdminLayout = () => {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	return (
		<>
			<div className="flex h-dvh flex-col overflow-hidden bg-slate-100">
				<AdminHeader
					toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
				/>

				<div className="flex flex-1 min-h-0">
					<Sidebar
						sidebarOpen={sidebarOpen}
						closeSidebar={() => setSidebarOpen(false)}
						menu={adminMenu}
						role="Admin"
					/>
					<main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5 lg:p-6">
						<Outlet />
					</main>
				</div>
			</div>
		</>
	);
};

export default AdminLayout;
