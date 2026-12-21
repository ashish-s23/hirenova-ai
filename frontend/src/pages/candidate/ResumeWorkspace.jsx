import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FileSearch, Sparkles, History, ArrowUpRight, Search } from "lucide-react";
import api, { getError } from "../../api/axios";

function MatchScore({ result }) {
    const score = result.matchScore;
    return (
        <div className="space-y-4">
            <div className="flex items-end justify-between gap-3">
                <span className="font-semibold text-slate-600">Skill coverage</span>
                <strong className="text-3xl font-bold text-blue-700">{score == null ? "N/A" : score + "%"}</strong>
            </div>
            {score != null && (
                <div role="progressbar" aria-label="Skill coverage" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: score + "%" }} />
                </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
                {[["Found in resume", result.matchedSkills, "bg-emerald-50 text-emerald-800"], ["Not found", result.missingSkills, "bg-amber-50 text-amber-800"]].map(([label, skills, style]) => (
                    <div key={label}>
                        <h3 className="mb-2 text-sm font-semibold">{label}</h3>
                        <div className="flex flex-wrap gap-2">
                            {skills?.length ? skills.map(skill => <span key={skill} className={"rounded-lg px-2.5 py-1 text-xs font-medium " + style}>{skill}</span>) : <span className="text-sm text-slate-500">None</span>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function ResumeWorkspace() {
    const [params] = useSearchParams();
    const linkedId = params.get("job") || "";
    const [selected, setSelected] = useState(linkedId);
    const [linkedJob, setLinkedJob] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [query, setQuery] = useState("");
    const [jobLoading, setJobLoading] = useState(true);
    const [jobError, setJobError] = useState("");
    const [profile, setProfile] = useState(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState("");
    const [tab, setTab] = useState("compare");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);
    const [recommendations, setRecommendations] = useState(null);
    const [history, setHistory] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        api.get("/profile/me", { signal: controller.signal }).then(res => setProfile({ ...res.data.profile, resumeAvailable: res.data.resumeAvailable }))
            .catch(err => { if (!controller.signal.aborted && err.response?.status !== 404) setProfileError(getError(err)); })
            .finally(() => { if (!controller.signal.aborted) setProfileLoading(false); });
        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        setJobLoading(true);
        setJobError("");
        api.get("/job", { params: { keyword: query, limit: 50 }, signal: controller.signal })
            .then(res => setJobs(res.data.jobs || []))
            .catch(err => { if (!controller.signal.aborted) setJobError(getError(err)); })
            .finally(() => { if (!controller.signal.aborted) setJobLoading(false); });
        return () => controller.abort();
    }, [query]);

    useEffect(() => {
        if (!linkedId) return;
        const controller = new AbortController();
        api.get("/job/" + encodeURIComponent(linkedId), { signal: controller.signal })
            .then(res => { if (res.data.job?.status === "open") setLinkedJob(res.data.job); else { setSelected(""); setJobError("This job is no longer open."); } })
            .catch(err => { if (!controller.signal.aborted) { setSelected(""); setJobError(getError(err)); } });
        return () => controller.abort();
    }, [linkedId]);

    const options = linkedJob && !jobs.some(job => job._id === linkedJob._id) ? [linkedJob, ...jobs] : jobs;
    const hasResume = Boolean(profile?.resume?.filename && profile.resumeAvailable !== false);
    const missingResume = Boolean(profile?.resume?.filename && profile.resumeAvailable === false);
    const jobSelected = options.some(job => job._id === selected);

    async function run(action) {
        setError("");
        setBusy(true);
        try { await action(); }
        catch (err) { setError(getError(err)); }
        finally { setBusy(false); }
    }

    async function analyze() {
        setResult(null);
        await run(async () => {
            const { data } = await api.post("/ai/analyze/" + encodeURIComponent(selected));
            setResult(data);
            setHistory(null);
        });
    }

    async function loadRecommendations() {
        await run(async () => {
            const { data } = await api.get("/ai/recommendations");
            setRecommendations(data);
        });
    }

    async function loadHistory() {
        await run(async () => {
            const { data } = await api.get("/ai/history");
            setHistory(data.analyses || []);
        });
    }

    async function clearHistory() {
        if (!window.confirm("Delete all your saved resume comparisons?")) return;
        await run(async () => {
            await api.delete("/ai/history");
            setHistory([]);
        });
    }

    return (
        <div className="space-y-6">
            <header className="rounded-2xl bg-slate-950 p-6 text-white sm:p-8">
                <FileSearch size={30} className="mb-4 text-blue-300" />
                <h1 className="text-3xl font-bold">Resume workspace</h1>
                <p className="mt-2 max-w-xl text-slate-300">See which listed job requirements appear in your resume, discover learning gaps, and revisit past comparisons.</p>
            </header>
            <div className="panel flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="font-semibold">Your PDF resume</p>
                    <p className="mt-1 break-all text-sm text-slate-500">{profileLoading ? "Checking your resume..." : profileError || (hasResume ? profile.resume.originalName : missingResume ? "Previously uploaded file is missing. Please upload your PDF again." : "No resume uploaded yet")}</p>
                </div>
                <Link className="btn-secondary inline-flex items-center gap-2" to="/candidate/profile">{hasResume ? "Manage resume" : missingResume ? "Upload PDF again" : "Upload PDF"} <ArrowUpRight size={16} /></Link>
            </div>
            <div className="flex flex-wrap gap-2 border-b border-slate-200">
                {[["compare","Compare with a job",FileSearch],["recommendations","Job suggestions",Sparkles],["history","History",History]].map(([id,label,Icon]) => (
                    <button key={id} disabled={busy} onClick={() => { setTab(id); setError(""); if(id === "history" && history === null) loadHistory(); }} aria-pressed={tab === id} className={"flex items-center gap-2 rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold " + (tab === id ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:bg-slate-100")}><Icon size={17} />{label}</button>
                ))}
            </div>
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}

            {tab === "compare" && <>
                <section className="panel space-y-4">
                    <h2 className="text-lg font-bold">Choose an open job</h2>
                    <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); setQuery(keyword.trim()); }}>
                        <input className="field flex-1 min-w-40" aria-label="Find jobs to compare" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Search title or skill" />
                        <button className="btn-secondary inline-flex items-center gap-2" disabled={jobLoading}><Search size={16} />Search</button>
                    </form>
                    {jobError && <p role="alert" className="text-sm text-red-700">{jobError}</p>}
                    <label className="block text-sm font-medium" htmlFor="match-job">Job</label>
                    <select id="match-job" className="field" value={selected} onChange={e => { setSelected(e.target.value); setResult(null); }} disabled={jobLoading || busy}>
                        <option value="">{jobLoading ? "Loading jobs..." : "Select a job"}</option>
                        {options.map(job => <option key={job._id} value={job._id}>{job.title} — {job.company?.name || "Company"}{job.isDemo ? " (Demo)" : ""}</option>)}
                    </select>
                    {!options.length && !jobLoading && !jobError && <p className="text-sm text-slate-500">No open jobs found. Try another search.</p>}
                    <button className="btn-primary" disabled={!hasResume || !jobSelected || busy} onClick={analyze}>{busy ? "Comparing..." : "Compare resume"}</button>
                    {!hasResume && !profileLoading && <p className="text-sm text-slate-500">Upload a readable PDF in My Profile first.</p>}
                </section>
                {result && <section className="panel space-y-5">
                    <h2 className="text-xl font-bold">{result.job.title}{result.job.isDemo ? " (Demo)" : ""}</h2>
                    <MatchScore result={result.analysis} />
                    <div className="border-t border-slate-100 pt-4">
                        <h3 className="font-semibold">Resume improvement suggestions</h3>
                        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-600">{result.analysis.suggestions?.map(s => <li key={s}>{s}</li>)}</ul>
                    </div>
                    <Link className="font-semibold text-blue-700" to={"/jobs/" + result.job._id}>View job details →</Link>
                </section>}
            </>}

            {tab === "recommendations" && <>
                <section className="panel space-y-3">
                    <h2 className="text-lg font-bold">Discover relevant jobs</h2>
                    <p className="text-sm text-slate-500">Rank recent open jobs by keyword coverage in your resume.</p>
                    <button className="btn-primary" onClick={loadRecommendations} disabled={!hasResume || busy}>{busy ? "Finding jobs..." : "Find job suggestions"}</button>
                </section>
                {recommendations && <>
                    <section className="panel">
                        <h3 className="mb-3 font-semibold">Detected technical skills</h3>
                        <div className="flex flex-wrap gap-2">{recommendations.extractedSkills?.length ? recommendations.extractedSkills.map(s => <span key={s} className="rounded-lg bg-blue-50 px-3 py-1 text-sm text-blue-700">{s}</span>) : <p className="text-sm text-slate-500">No catalogued skills detected.</p>}</div>
                    </section>
                    {recommendations.recommendations?.length ? recommendations.recommendations.map(item => <section className="panel space-y-4" key={item.job._id}><div><h3 className="text-lg font-bold">{item.job.title}{item.job.isDemo ? " (Demo)" : ""}</h3><p className="text-sm text-slate-500">{item.job.company?.name} · {item.job.location}</p></div><MatchScore result={item} /><Link className="font-semibold text-blue-700" to={"/jobs/" + item.job._id}>View details →</Link></section>) : <p className="panel text-sm text-slate-500">No open jobs are available.</p>}
                </>}
            </>}

            {tab === "history" && <section className="panel space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold">Previous comparisons</h2>
                    <div className="flex flex-wrap gap-2"><button className="btn-secondary" disabled={busy} onClick={loadHistory}>Refresh</button><button className="btn-secondary text-red-700" disabled={busy || !history?.length} onClick={clearHistory}>Clear history</button></div>
                </div>
                {busy && <p className="text-sm text-slate-500">Loading...</p>}
                {!busy && history?.length === 0 && <p className="text-sm text-slate-500">Your saved comparisons will appear here.</p>}
                {history?.map(item => <article key={item._id} className="space-y-3 rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{item.jobId?.title || "Unavailable job"}</h3><span className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</span></div><MatchScore result={item} /></article>)}
            </section>}
            <p className="text-xs leading-relaxed text-slate-500">Skill coverage is a keyword-based learning aid, not a hiring probability, ATS certification, or assessment of your ability. Only list skills and experience you actually have.</p>
        </div>
    );
}
