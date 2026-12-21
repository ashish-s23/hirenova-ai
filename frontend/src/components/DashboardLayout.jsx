import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Briefcase, FileText, User, FileSearch, Building2, PlusCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const candidateLinks=[
    {name:"Overview",path:"/candidate",Icon:LayoutDashboard},
    {name:"My Applications",path:"/candidate/applications",Icon:FileText},
    {name:"My Profile",path:"/candidate/profile",Icon:User},
    {name:"Resume Match",path:"/candidate/resume-match",Icon:FileSearch},
    {name:"Browse Jobs",path:"/jobs",Icon:Briefcase},
];
const recruiterLinks=[
    {name:"Overview",path:"/recruiter",Icon:LayoutDashboard},
    {name:"Companies",path:"/recruiter/companies",Icon:Building2},
    {name:"Post Job",path:"/recruiter/post-job",Icon:PlusCircle},
    {name:"Manage Jobs",path:"/recruiter/jobs",Icon:Briefcase},
];
export default function DashboardLayout() {
    const {user}=useAuth();
    const recruiter=user.role==="recruiter";
    const links=recruiter?recruiterLinks:candidateLinks;
    return (
        <div className="hn-dashboard">
            <aside className="hn-sidebar">
                <div className="hn-sidebar-title flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-200 font-bold text-slate-900">{user.name?.trim()?.charAt(0)?.toUpperCase() || "H"}</span><div className="min-w-0"><h2 className="truncate font-bold">{user.name || "Your workspace"}</h2><p className="mt-0.5 text-xs capitalize text-slate-300">{user.role} workspace</p></div></div>
                <nav aria-label="Workspace navigation" className="hn-sidebar-nav space-y-0 md:space-y-1">{links.map(({name,path,Icon})=><NavLink key={path} to={path} end className={({isActive})=>"hn-sidebar-link"+(isActive?" active":"")}><Icon size={19} className="shrink-0"/>{name}</NavLink>)}</nav>
            </aside>
            <div className="hn-workspace"><Outlet/></div>
        </div>
    );
}
