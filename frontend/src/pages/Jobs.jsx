import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import api, { getError } from "../api/axios";
import JobCard from "../components/JobCard";

export default function Jobs() {
    const [params, setParams] = useSearchParams();
    const keyword = params.get("keyword") || "";
    const location = params.get("location") || "";
    const jobType = params.get("jobType") || "";
    const page = Math.max(1, Math.min(10000, Number.parseInt(params.get("page") || "1", 10) || 1));
    const [filters, setFilters] = useState({ keyword, location, jobType });
    const [data, setData] = useState({ jobs: [], total: 0, totalPages: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    useEffect(() => { setFilters({ keyword, location, jobType }); }, [keyword, location, jobType]);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError("");
        api.get("/job", { params: { keyword, location, jobType, page, limit: 12 }, signal: controller.signal })
            .then(res => setData(res.data))
            .catch(err => { if (!controller.signal.aborted) setError(getError(err)); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [keyword, location, jobType, page, retry]);

    function submit(e) {
        e.preventDefault();
        setParams(Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, value.trim()]).filter(([,value]) => value)));
    }
    function goToPage(next) {
        setParams(prev => { const updated = new URLSearchParams(prev); updated.set("page", String(next)); return updated; });
        window.scrollTo({top: 0, behavior: "smooth"});
    }

    return (
        <div className="container-page">
            <header className="mb-6 rounded-2xl bg-gradient-to-br from-slate-950 to-indigo-900 p-7 text-white sm:p-10">
                <p className="mb-3 text-sm font-semibold text-indigo-200">Career opportunities</p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Find your next opportunity</h1>
                <p className="mt-2 text-slate-300">Explore roles by location, skill, or job type.</p>
                <div className="mt-6 flex flex-wrap gap-2">{["Full-time","Internship","Part-time","Contract"].map(type=><button key={type} type="button" aria-pressed={jobType===type} className={"rounded-full border px-3.5 py-1.5 text-sm font-medium "+(jobType===type?"border-white bg-white text-indigo-900":"border-white/30 bg-white/5 text-white hover:bg-white/15")} onClick={()=>{const next=new URLSearchParams(params); if(jobType===type)next.delete("jobType");else next.set("jobType",type);next.delete("page");setParams(next);}}>{type}</button>)}</div>
            </header>
            <form onSubmit={submit} className="panel mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-sm font-medium">Keyword<input className="field mt-1" placeholder="React, developer..." value={filters.keyword} onChange={e => setFilters({...filters, keyword:e.target.value})} /></label>
                <label className="text-sm font-medium">Location<input className="field mt-1" placeholder="City or region" value={filters.location} onChange={e => setFilters({...filters, location:e.target.value})} /></label>
                <label className="text-sm font-medium">Job type<select className="field mt-1" value={filters.jobType} onChange={e => setFilters({...filters, jobType:e.target.value})}><option value="">All types</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select></label>
                <div className="flex items-end gap-2"><button className="btn-primary flex flex-1 justify-center items-center gap-2"><Search size={17} />Search</button><button type="button" className="btn-secondary" onClick={() => {setFilters({keyword:"", location:"",jobType:""});setParams({});}}>Reset</button></div>
            </form>
            {loading ? <div role="status" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{Array.from({length:6},(_,i)=><div key={i} className="panel h-60 animate-pulse bg-slate-100"/>)}<span className="sr-only">Loading jobs...</span></div>
            : error ? <div role="alert" className="panel space-y-3"><p className="text-red-700">{error}</p><button className="btn-secondary" onClick={()=>setRetry(i=>i+1)}>Try again</button></div>
            : <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl font-bold text-slate-900">Search results</h2><p className="mt-1 text-sm text-slate-500">{data.total} {data.total === 1 ? "listing" : "listings"} found</p></div><p className="text-xs text-slate-500">Demo jobs are labelled and do not accept applications.</p></div>
                {data.jobs.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{data.jobs.map(job => <JobCard key={job._id} job={job} />)}</div> : <div className="panel py-12 text-center"><h2 className="text-lg font-semibold">No matching jobs</h2><p className="mt-2 text-slate-500">Try a different keyword or clear your filters.</p></div>}
                {(data.totalPages > 1 || page > 1) && <nav aria-label="Job results pages" className="mt-7 flex items-center justify-center gap-4"><button className="btn-secondary inline-flex items-center gap-1" disabled={page<=1} onClick={()=>goToPage(page-1)}><ChevronLeft size={16} />Previous</button><span className="text-sm text-slate-500">Page {page} of {Math.max(data.totalPages, 1)}</span><button className="btn-secondary inline-flex items-center gap-1" disabled={page>=data.totalPages} onClick={()=>goToPage(page+1)}>Next<ChevronRight size={16} /></button></nav>}
            </>}
        </div>
    );
}
