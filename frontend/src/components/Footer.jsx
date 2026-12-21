import { Link } from "react-router-dom";
import { BriefcaseBusiness, ArrowUpRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Footer() {
    const {user}=useAuth();
    const dashboard=user?.role==="admin"?"/admin":user?.role==="recruiter"?"/recruiter":"/candidate";
    return (
        <footer className="mt-auto bg-[#202934] text-slate-300">
            <div className="mx-auto grid max-w-7xl gap-8 px-6 py-11 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr]">
                <div>
                    <Link to="/" className="hn-brand text-xl text-white"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-200 text-slate-950"><BriefcaseBusiness size={20}/></span>HireNova AI</Link>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed">Job discovery, resume insights, and recruitment management in one workspace.</p>
                </div>
                <div><h2 className="mb-4 text-sm font-semibold text-white">Explore</h2><div className="flex flex-col items-start gap-3 text-sm"><Link to="/" className="hover:text-white">Home</Link><Link to="/jobs" className="hover:text-white">Browse jobs</Link><Link to="/jobs?jobType=Internship" className="hover:text-white">Internships</Link></div></div>
                <div><h2 className="mb-4 text-sm font-semibold text-white">Your workspace</h2><div className="flex flex-col items-start gap-3 text-sm">{user?<Link to={dashboard} className="inline-flex items-center gap-1 hover:text-white">Dashboard <ArrowUpRight size={14}/></Link>:<><Link to="/login" className="hover:text-white">Sign in</Link><Link to="/register" className="hover:text-white">Create account</Link></>}</div></div>
            </div>
            <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-6 py-5 text-xs"><p>© {new Date().getFullYear()} HireNova AI.</p><p>Built with the MERN stack by Ashish Kumar Singh.</p></div></div>
        </footer>
    );
}
