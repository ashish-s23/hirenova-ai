import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Briefcase, FileSearch, ArrowUpRight, CheckCircle2, ArrowRight } from "lucide-react";
import api, { getError } from "../api/axios";
import JobCard from "../components/JobCard";
import { useAuth } from "../context/AuthContext";

export default function Home() {
    const [keyword, setKeyword] = useState("");
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [total, setTotal] = useState(0);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        const controller = new AbortController();
        api.get("/job", { params: { limit: 6 }, signal: controller.signal })
            .then(res => { setJobs(res.data.jobs || []); setTotal(res.data.total || 0); })
            .catch(err => { if (!controller.signal.aborted) setError(getError(err)); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, []);

    const next = user?.role === "candidate" ? "/candidate/resume-match" : user?.role === "recruiter" ? "/recruiter" : user?.role === "admin" ? "/admin" : "/register";
    const action = user?.role === "candidate" ? "Compare my resume" : user ? "Open dashboard" : "Create an account";

    return (
        <>
            <section className="overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.12fr_0.88fr] lg:py-24">
                    <div>
                        <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-indigo-300"><span className="h-2 w-2 rounded-full bg-indigo-400"/> Career discovery and recruitment</p>
                        <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">Your next career move starts with the <span className="text-indigo-300">right match.</span></h1>
                        <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">Discover open roles, understand how your resume aligns with job requirements, and manage your applications in one place.</p>
                        <form onSubmit={e => { e.preventDefault(); navigate("/jobs?keyword=" + encodeURIComponent(keyword.trim())); }} className="mt-8 flex max-w-xl flex-wrap gap-2 rounded-2xl border border-white/20 bg-white p-2 text-slate-900 sm:flex-nowrap">
                            <div className="flex min-w-0 flex-1 items-center gap-2 px-2"><Search size={20} className="shrink-0 text-slate-400"/><input aria-label="Search job title or skill" className="w-full min-w-32 bg-transparent py-3 outline-none" placeholder="Job title or skill" value={keyword} onChange={e=>setKeyword(e.target.value)}/></div>
                            <button className="btn-primary">Find jobs <span aria-hidden="true">→</span></button>
                        </form>
                        <div className="mt-5 flex flex-wrap gap-2 text-sm"><span className="py-1.5 text-slate-300">Explore:</span>{["React","Data Analyst","Internship"].map(label=><Link key={label} to={"/jobs?keyword="+encodeURIComponent(label)} className="rounded-full border border-white/20 px-3 py-1.5 text-indigo-100 hover:border-indigo-300 hover:bg-white/10">{label}</Link>)}</div>
                    </div>
                    <div className="rounded-3xl border border-white/15 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-sm sm:p-9">
                        <div className="mb-7 flex items-center justify-between gap-3"><div><p className="text-sm font-medium text-indigo-200">Built for your career</p><h2 className="mt-1 text-2xl font-bold">A smarter job search</h2></div><FileSearch size={36} className="shrink-0 text-indigo-200"/></div>
                        <div className="space-y-3">
                            {[["Discover opportunities", "Filter open jobs by title, location and type.", Briefcase],["Understand your skill gaps","Compare a PDF resume with job requirements.",FileSearch],["Track your progress","Follow your submitted applications.",CheckCircle2]].map(([title,description,Icon])=><div key={title} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"><div className="rounded-xl bg-indigo-400/20 p-3 text-indigo-200"><Icon size={22}/></div><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">{description}</p></div></div>)}
                        </div>
                        <Link to={next} className="mt-6 inline-flex items-center gap-2 font-semibold text-indigo-200 hover:text-white">{action} <ArrowUpRight size={17}/></Link>
                    </div>
                </div>
            </section>

            <section className="container-page !py-12 sm:!py-16">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-sm font-semibold text-indigo-700">Explore opportunities</p><h2 className="text-3xl font-bold tracking-tight">Latest openings</h2><p className="mt-1 text-sm text-slate-500">{loading ? "Loading available roles..." : error ? "Jobs are temporarily unavailable." : total + " listings available"}</p></div><Link className="inline-flex items-center gap-2 font-semibold text-indigo-700" to="/jobs">View all jobs <ArrowRight size={17}/></Link></div>
                {loading ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{Array.from({length:3},(_,i)=><div key={i} className="panel h-56 animate-pulse bg-slate-100"/>)}</div> : error ? <div role="alert" className="panel"><p className="text-slate-600">{error}</p><Link className="mt-3 inline-block font-semibold text-indigo-700" to="/jobs">Go to job search</Link></div> : jobs.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{jobs.map(job=><JobCard key={job._id} job={job}/>)}</div> : <div className="panel flex items-center gap-4"><Briefcase size={30} className="text-slate-400"/><div><h3 className="font-semibold">No open jobs yet</h3><p className="text-sm text-slate-500">New listings will appear here once recruiters publish them.</p></div></div>}
            </section>
            <section className="border-t border-slate-200 bg-white">
                <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 md:grid-cols-2">
                    <div><h2 className="text-2xl font-bold">Hiring for your team?</h2><p className="mt-2 max-w-lg leading-relaxed text-slate-600">Create a company profile, publish opportunities, and manage applications through the recruiter dashboard.</p></div>
                    <div className="flex md:justify-end"><Link to={user?.role === "recruiter" ? "/recruiter" : user ? next : "/register"} className="btn-primary inline-flex items-center gap-2">{user ? "Open dashboard" : "Get started"} <ArrowRight size={16}/></Link></div>
                </div>
            </section>
        </>
    );
}
