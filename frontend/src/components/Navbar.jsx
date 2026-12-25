import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Sun, Moon, BriefcaseBusiness, Menu, X, ChevronDown, LogOut, FileText, User, LayoutDashboard, FileSearch } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import toast from "react-hot-toast";

function ThemeToggle({ onToggle }) {
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
    const label = dark ? "Switch to light mode" : "Switch to dark mode";

    function toggleTheme() {
        const next = dark ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        setDark(!dark);
        try {
            localStorage.setItem("hirenova-theme", next);
        } catch { /* Keep the current theme for this session. */ }
        onToggle();
    }

    return (
        <button type="button" aria-label={label} title={label} onClick={toggleTheme}
            className="hn-theme-toggle grid h-10 w-10 shrink-0 place-items-center rounded-full">
            {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
        </button>
    );
}

export default function Navbar() {
    const {user,logout}=useAuth();
    const navigate=useNavigate();
    const location=useLocation();
    const [menu,setMenu]=useState("");
    const nav=useRef(null);
    const trigger=useRef(null);
    const candidate=user?.role==="candidate";
    const dashboard=user?.role==="admin"?"/admin":user?.role==="recruiter"?"/recruiter":"/candidate";
    const links=[["/","Home"],["/jobs","Explore jobs"]];
    if (user) links.push([dashboard,"Dashboard"]);
    if (candidate) links.push(["/candidate/applications","My jobs"]);
    if (user?.role==="recruiter") links.push(["/recruiter/jobs","Manage jobs"]);
    useEffect(()=>setMenu(""),[location]);
    useEffect(()=>{
        function dismiss(e) { if (!nav.current?.contains(e.target)) setMenu(""); }
        document.addEventListener("pointerdown",dismiss);
        return ()=>document.removeEventListener("pointerdown",dismiss);
    },[]);
    function toggle(name,e) {
        trigger.current=e.currentTarget;
        setMenu(menu===name?"":name);
    }
    function close() { setMenu(""); }
    function signOut() {
        close(); logout(); toast.success("Logged out successfully"); navigate("/login");
    }
    const navigation=links.map(([path,title])=><NavLink key={path} end={path!=="/jobs"} to={path} onClick={close}
        className={({isActive})=>"hn-nav-link"+(isActive?" active":"")}>{title}</NavLink>);
    return <nav ref={nav} aria-label="Main" className="sticky top-0 z-50 border-b border-slate-200 bg-white text-slate-900"
        onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();}}
        onKeyDown={e=>{if(e.key==="Escape" && menu){close();trigger.current?.focus();}}}>
        <div className="relative mx-auto flex max-w-7xl items-center gap-1 px-2 py-3 min-[360px]:gap-2 min-[360px]:px-4 sm:px-6">
            <Link to="/" onClick={close} className="hn-brand mr-auto text-base min-[360px]:text-lg sm:text-[22px]"><span className="hn-brand-icon"><BriefcaseBusiness size={20}/></span><span>HireNova <span className="text-blue-700">AI</span></span></Link>
            <div className="mr-4 hidden items-center gap-1 lg:flex">{navigation}</div>
            <ThemeToggle onToggle={close} />
            {user?<div className="relative flex items-center gap-2">
                {candidate && <Link className="hidden h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-blue-100 sm:grid" aria-label="My applications" title="My applications" onClick={close} to="/candidate/applications"><FileText size={19}/></Link>}
                <button className="flex items-center gap-1 rounded-full" aria-expanded={menu==="account"} aria-label="Account menu" onClick={e=>toggle("account",e)}><Avatar/><ChevronDown size={16}/></button>
                {menu==="account" && <div className="absolute right-0 top-full mt-3 grid w-56 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                    <p className="truncate border-b border-slate-100 px-3 py-2 font-bold">{user.name}</p>
                    {[[dashboard,"Dashboard",LayoutDashboard],...(candidate?[["/candidate/profile","My profile",User],["/candidate/resume-match","Resume match",FileSearch]]:[])].map(([path,label,Icon])=>
                        <Link key={path} onClick={close} to={path} className="hn-nav-link flex items-center gap-2"><Icon size={17}/>{label}</Link>)}
                    <button onClick={signOut} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"><LogOut size={17}/>Sign out</button>
                </div>}
            </div>:<>
                <Link to="/login" onClick={close} className="text-sm font-semibold sm:px-3">Sign in</Link>
                <Link to="/register" onClick={close} className="hidden rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white sm:block">Get started</Link>
            </>}
            <button className="rounded-full bg-slate-100 p-2 lg:hidden" aria-label="Toggle navigation" aria-expanded={menu==="mobile"} onClick={e=>toggle("mobile",e)}>{menu==="mobile"?<X size={21}/>:<Menu size={21}/>}</button>
            {menu==="mobile" && <div className="absolute inset-x-0 top-full grid gap-1 border-t border-slate-100 bg-white p-3 shadow-lg lg:hidden">{navigation}{!user && <Link to="/register" onClick={close} className="hn-nav-link">Create account</Link>}</div>}
        </div>
    </nav>;
}
