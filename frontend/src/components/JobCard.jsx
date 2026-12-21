import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Briefcase, Clock3 } from "lucide-react";

export default function JobCard({ job }) {
    const company = job.company?.name || "Company";
    const initials = company.split(/\s+/).slice(0,2).map(word=>word[0]).join("").toUpperCase();
    return (
        <article className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-sm font-bold text-indigo-700" aria-hidden="true">{initials}</div>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-600">{company}</p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin size={13}/>{job.location}</p>
                    </div>
                </div>
                {job.isDemo && <span className="shrink-0 rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">Demo job</span>}
            </div>
            <h2 className="text-lg font-bold leading-snug text-slate-950"><Link className="group-hover:text-indigo-700" to={"/jobs/"+job._id}>{job.title}</Link></h2>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1.5"><Briefcase size={14}/>{job.jobType}</span>
                <span className="flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1.5"><Clock3 size={14}/>{job.experience === 0 ? "Entry level" : job.experience + "+ year(s)"}</span>
            </div>
            <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-600">{job.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
                {job.requirements?.slice(0,4).map((skill,i)=><span key={i} className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600">{skill}</span>)}
            </div>
            <div className="mt-auto pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div><p className="text-xs text-slate-500">{job.isDemo ? "Illustrative salary" : "Annual salary"}</p><p className="mt-0.5 font-bold text-slate-900">₹{job.salary?.toLocaleString("en-IN")}<span className="text-xs font-normal text-slate-500"> /yr</span></p></div>
                    <Link to={"/jobs/"+job._id} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">View details <ArrowUpRight size={15}/></Link>
                </div>
            </div>
        </article>
    );
}
