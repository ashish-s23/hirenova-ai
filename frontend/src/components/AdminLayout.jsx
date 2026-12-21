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
        <div className="hn-dashboard">
            <aside className="hn-sidebar">
                <div className="hn-sidebar-title flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-200 text-slate-900"><ShieldCheck size={23}/></span><div><h2 className="font-bold">Admin workspace</h2><p className="text-xs text-slate-300">Platform management</p></div></div>
                <nav aria-label="Admin navigation" className="hn-sidebar-nav space-y-0 md:space-y-1">{links.map(({name,path,Icon})=><NavLink key={path} to={path} end className={({isActive})=>"hn-sidebar-link"+(isActive?" active":"")}><Icon size={19} className="shrink-0"/>{name}</NavLink>)}</nav>
            </aside>
            <div className="hn-workspace"><Outlet/></div>
        </div>
    );
};
export default AdminLayout;
