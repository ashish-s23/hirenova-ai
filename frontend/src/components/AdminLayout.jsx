import { NavLink, Outlet } from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    Building2,
    Briefcase,
    FileText,
    Sparkles,
    ShieldCheck
} from "lucide-react";

const AdminLayout = () => {

    const links = [

        {
            name: "Overview",
            path: "/admin",
            Icon: LayoutDashboard
        },
        {
            name: "Users",
            path: "/admin/users",
            Icon: Users
        },
        {
            name: "Companies",
            path: "/admin/companies",
            Icon: Building2
        },
        {
            name: "Jobs",
            path: "/admin/jobs",
            Icon: Briefcase
        },
        {
            name: "Applications",
            path: "/admin/applications",
            Icon: FileText
        },
        {
            name: "AI Analytics",
            path: "/admin/ai-analytics",
            Icon: Sparkles
        }
    ];

    return (

        <div className="mx-auto flex max-w-7xl flex-col
            gap-6 px-4 py-8 md:flex-row">

            <aside className="h-fit w-full rounded-xl
                bg-slate-950 p-5 text-white md:w-64">

                <div className="mb-8 flex items-center gap-2">

                    <ShieldCheck className="text-blue-400" />

                    <h2 className="text-xl font-bold">
                        Admin Panel
                    </h2>

                </div>

                <div className="space-y-2">

                    {links.map(({ name, path, Icon }) => (

                        <NavLink
                            key={path}
                            to={path}
                            end
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg
                                px-4 py-3 ${
                                    isActive
                                    ? "bg-blue-600"
                                    : "hover:bg-slate-800"
                                }`
                            }
                        >

                            <Icon size={20} />

                            {name}

                        </NavLink>

                    ))}

                </div>

            </aside>

            <main className="min-w-0 flex-1">

                <Outlet />

            </main>

        </div>
    );
};

export default AdminLayout;