import { Link, NavLink, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Menu, X, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const dashboard = user?.role === "admin" ? "/admin" : user?.role === "recruiter" ? "/recruiter" : "/candidate";
    const navClass = ({isActive}) => "rounded-lg px-3 py-2 text-sm font-semibold transition " + (isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950");

    function handleLogout() {
        logout(); setOpen(false); toast.success("Logged out successfully"); navigate("/login");
    }
    return (
        <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3">
                <Link to="/" onClick={()=>setOpen(false)} className="flex items-center gap-2.5 text-xl font-bold tracking-tight"><span className="rounded-xl bg-indigo-600 p-2.5 text-white"><BriefcaseBusiness size={21}/></span><span>HireNova <span className="text-indigo-600">AI</span></span></Link>
                <button className="rounded-lg p-2 text-slate-700 md:hidden" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open ? <X size={25}/> : <Menu size={25}/>}</button>
                <div className={(open ? "flex " : "hidden ")+"w-full flex-col gap-2 border-t border-slate-100 pt-3 md:flex md:w-auto md:flex-row md:items-center md:border-t-0 md:pt-0"}>
                    <NavLink end to="/" className={navClass} onClick={()=>setOpen(false)}>Home</NavLink>
                    <NavLink to="/jobs" className={navClass} onClick={()=>setOpen(false)}>Explore jobs</NavLink>
                    {user ? <>
                        <NavLink to={dashboard} className={navClass} onClick={()=>setOpen(false)}>Dashboard</NavLink>
                        <span className="px-3 text-sm font-medium text-slate-600">{user.name}</span>
                        <button className="btn-secondary !px-4 !py-2 text-sm" onClick={handleLogout}>Logout</button>
                    </> : <>
                        <NavLink to="/login" className={navClass} onClick={()=>setOpen(false)}>Sign in</NavLink>
                        <Link to="/register" onClick={()=>setOpen(false)} className="btn-primary inline-flex items-center justify-center gap-2 !px-4 !py-2.5 text-sm">Get started <ArrowUpRight size={16}/></Link>
                    </>}
                </div>
            </div>
        </nav>
    );
}
