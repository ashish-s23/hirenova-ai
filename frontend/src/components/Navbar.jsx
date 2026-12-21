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
    const navClass = ({isActive}) => "hn-nav-link" + (isActive ? " active" : "");

    function handleLogout() {
        logout(); setOpen(false); toast.success("Logged out successfully"); navigate("/login");
    }
    return (
        <nav className="hn-navbar sticky top-0 z-50">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <Link to="/" onClick={()=>setOpen(false)} className="hn-brand text-[22px]"><span className="hn-brand-icon"><BriefcaseBusiness size={20}/></span><span>HireNova <span className="text-sky-200">AI</span></span></Link>
                <button className="rounded-lg p-2 text-white md:hidden" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open ? <X size={25}/> : <Menu size={25}/>}</button>
                <div className={(open ? "flex " : "hidden ")+"w-full flex-col gap-2 border-t border-white/15 pt-3 md:flex md:w-auto md:flex-row md:items-center md:border-t-0 md:pt-0"}>
                    <NavLink end to="/" className={navClass} onClick={()=>setOpen(false)}>Home</NavLink>
                    <NavLink to="/jobs" className={navClass} onClick={()=>setOpen(false)}>Explore jobs</NavLink>
                    {user ? <>
                        <NavLink to={dashboard} className={navClass} onClick={()=>setOpen(false)}>Dashboard</NavLink>
                        <span className="px-3 text-sm font-medium text-slate-200">{user.name}</span>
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
