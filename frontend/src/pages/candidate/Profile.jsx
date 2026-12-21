import { PicturePicker } from "../../components/Avatar";
import SkillEditor, { cleanSkills } from "../../components/SkillEditor";
import { useEffect, useState } from "react";
import api, {
    getError,
    downloadFile
} from "../../api/axios";

import toast from "react-hot-toast";

const Profile = () => {

    const [form, setForm] = useState({
        phone: "",
        bio: "",
        skills: [],
        location: "",
        github: "",
        linkedin: "",
        portfolio: "",
        additionalLinks: [],
        education: [],
        experience: []
    });

    const [draft,setDraft] = useState("");
    const [saving,setSaving] = useState(false);
    const [status,setStatus] = useState("loading");
    const [resume, setResume] = useState(null);
    const [resumeAvailable, setResumeAvailable] = useState(false);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const [notice,setNotice] = useState("");
    const [reading,setReading] = useState(false);
    const [fileKey,setFileKey] = useState(0);

    async function autofill() {
        setReading(true);
        setNotice("");
        try {
            const {data} = await api.post("/profile/resume/autofill");
            const fields = data.fields || {};
            const next = {...form};
            const added = [];
            for (const [key,label] of Object.entries({
                phone:"phone", location:"location", bio:"bio", github:"GitHub",
                linkedin:"LinkedIn", portfolio:"portfolio", education:"education"
            })) {
                const empty = Array.isArray(form[key]) ? !form[key].length : !form[key].trim();
                if (empty && fields[key]?.length) {
                    next[key] = fields[key];
                    added.push(label);
                }
            }
            const norm = value => (value || "").trim().toLowerCase().replace(/\s+/g," ");
            const jobs = form.experience.map(job=>({...job}));
            for (const job of fields.experience || []) {
                const existing = jobs.find(item=>norm(item.position)===norm(job.position) &&
                    norm(item.company)===norm(job.company) &&
                    (!item.duration || !job.duration || norm(item.duration)===norm(job.duration)));
                if (!existing) jobs.push(job);
                else for (const key of ["duration","description"]) {
                    if (!existing[key] && job[key]) existing[key]=job[key];
                }
            }
            if (JSON.stringify(jobs)!==JSON.stringify(form.experience)) {
                next.experience=jobs;
                added.push("experience");
            }
            const normalizeLink = url => url.trim().replace(/\/$/,"");
            const links = [...form.additionalLinks];
            const seen = new Set([next.github,next.linkedin,next.portfolio,...links].map(normalizeLink));
            for (const link of [fields.github, fields.linkedin, fields.portfolio, ...(fields.additionalLinks || [])]) {
                if (!link || seen.has(normalizeLink(link)) || links.length>=40) continue;
                links.push(link);
                seen.add(normalizeLink(link));
            }
            if (links.length>form.additionalLinks.length) {
                next.additionalLinks=links;
                added.push("additional links");
            }
            if (fields.skills?.length) {
                next.skills = cleanSkills([...form.skills,...fields.skills]);
                if (next.skills.length > form.skills.length) added.push("skills");
            }
            setForm(next);
            setNotice(added.length
                ? "Filled " + added.join(", ") + ". Review the changes below and select Save profile."
                : Object.keys(fields).length ? "No new fields to fill. Your current entries were kept."
                : "No details detected. Try a PDF with selectable text or enter your details below.");
        } catch {
            setNotice("Your PDF is saved, but autofill couldn't read it. Retry or enter your details below.");
        } finally { setReading(false); }
    }

    const fetchProfile = async () => {

        try {

            const res = await api.get("/profile/me");
            const p = res.data.profile;

            setForm({
                phone: p.phone || "",
                bio: p.bio || "",
                skills: cleanSkills(p.skills),
                location: p.location || "",
                github: p.github || "",
                linkedin: p.linkedin || "",
                portfolio: p.portfolio || "",
                additionalLinks: p.additionalLinks || [],
                education: p.education || [],
                experience: p.experience || []
            });

            setStatus("ready");
            setResume(p.resume || null);
            setResumeAvailable(res.data.resumeAvailable ?? Boolean(p.resume?.filename));

        } catch (error) {

            if (error.response?.status === 404) setStatus("ready");
            else {
                setStatus("failed");
                toast.error(getError(error));
            }
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const updateItem = (section, index, key, value) => {

        setForm(prev => ({
            ...prev,
            [section]: prev[section].map((item, i) =>
                i === index ? { ...item, [key]: value } : item
            )
        }));
    };

    const addItem = (section, item) => {

        setForm(prev => ({
            ...prev,
            [section]: [...prev[section], item]
        }));
    };

    const removeItem = (section, index) => {

        setForm(prev => ({
            ...prev,
            [section]: prev[section].filter((_, i) => i !== index)
        }));
    };

    const saveProfile = async (e) => {

        e.preventDefault();

        const pending = cleanSkills(draft);
        if (draft.trim() && !pending.length) return toast.error("Enter a skill name or clear the skills input.");
        const skills = cleanSkills([...form.skills,...pending]);
        setSaving(true);
        try {
            const additionalLinks=[...new Set(form.additionalLinks.map(link=>link.trim()).filter(Boolean))];
            const saved=await api.put("/profile/update", {...form, skills, additionalLinks});
            if (additionalLinks.length && !saved.data.profile?.additionalLinks) return toast.error("Additional links were not saved. Retry after the backend updates.");
            setForm(prev=>({...prev,skills,additionalLinks}));
            setDraft("");
            setNotice("");
            toast.success("Profile updated successfully");

        } catch (error) {

            toast.error(getError(error));
        } finally { setSaving(false); }
    };

    const uploadResume = async () => {

        if (!file) {
            return toast.error("Select a PDF file");
        }

        if (file.size > 5 * 1024 * 1024) {
            return toast.error("Maximum file size is 5 MB");
        }

        setUploading(true);

        try {

            const data = new FormData();

            data.append("resume", file);

            const res = await api.post(
                "/profile/resume/upload",
                data
            );

            setResume(res.data.resume);
            setResumeAvailable(true);
            setFile(null);

            setFileKey(n=>n+1);
            setUploading(false);
            toast.success("Resume uploaded");
            await autofill();

        } catch (error) {

            toast.error(getError(error));

        } finally {

            setUploading(false);
        }
    };

    const handleDownload = async () => {

        try {

            await downloadFile(
                "/profile/resume/download",
                resume?.originalName || "resume.pdf"
            );

        } catch (error) {

            toast.error("Unable to download resume");
        }
    };

    const deleteResume = async () => {

        if (!window.confirm("Delete your resume?")) return;

        try {

            await api.delete("/profile/resume");

            setResume(null);
            setResumeAvailable(false);

            setNotice("");
            toast.success("Resume deleted");

        } catch (error) {

            toast.error(getError(error));
        }
    };

    if (status==="loading") return <p role="status">Loading profile…</p>;
    if (status==="failed") return <button className="btn-secondary" onClick={fetchProfile}>Retry loading profile</button>;
    return (
        <div className="space-y-5">
            <h1 className="text-3xl font-bold">My profile</h1>
            <PicturePicker/>
            <fieldset disabled={uploading || reading || saving} className="panel min-w-0 space-y-4">

                <h2 className="text-xl font-bold">
                    Resume
                </h2>

                <p className="text-sm text-slate-500">
                    Upload a text-based PDF (up to 5 MB) to fill blank fields and add skills from the first five pages. Review the results before saving. Recruiters whose jobs you apply to can access your resume.
                </p>

                <input
                    type="file" key={fileKey}
                    accept="application/pdf,.pdf"
                    aria-label="Choose resume PDF" className="field"
                    onChange={e => setFile(e.target.files[0])}
                />

                <button
                    onClick={uploadResume}
                    disabled={!file}
                    className="btn-primary"
                >
                    {uploading ? "Uploading..." : "Upload & autofill"}
                </button>

                {resumeAvailable && !file && <button type="button" className="btn-secondary ml-2" onClick={autofill}>Autofill from saved PDF</button>}
                {resume?.filename && (

                    <div className="rounded-lg bg-slate-100 p-4">

                        <p className="mb-3 font-medium">
                            {resume.originalName}
                        </p>

                        {!resumeAvailable && <p className="mb-3 text-sm text-amber-800">This previously uploaded file is no longer available. Upload your PDF again to enable matching and downloads.</p>}
                        {resumeAvailable && <p className="mb-3 text-sm text-emerald-700">Resume available</p>}
                        <div className="flex flex-wrap gap-3">

                            <button
                                disabled={!resumeAvailable}
                                onClick={handleDownload}
                                className="btn-secondary"
                            >
                                Download
                            </button>

                            <button
                                onClick={deleteResume}
                                className="rounded-lg bg-red-600
                                px-5 py-3 text-white"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                )}

            </fieldset>

            <div role="status" aria-live="polite">
                {(reading || notice) && <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                    {reading ? "Reading your resume…" : notice}
                </div>}
            </div>
            <form autoComplete="off" onSubmit={saveProfile}>
                <fieldset disabled={saving || uploading || reading} className="min-w-0 space-y-5">
                    <section className="panel space-y-4">
                        <h2 className="text-xl font-bold">Personal details</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {["phone","location"].map(field=><label key={field} className="hn-auth-label capitalize">{field}
                                <input name={field} type={field==="phone"?"tel":"text"} className="field mt-2 font-normal" value={form[field]} onChange={handleChange}/>
                            </label>)}
                        </div>
                        <label className="hn-auth-label">Professional bio
                            <textarea name="bio" rows={3} className="field mt-2 font-normal" value={form.bio} onChange={handleChange} placeholder="What do you work on?"/>
                        </label>
                    </section>
                    <SkillEditor skills={form.skills} draft={draft} setDraft={setDraft} onChange={skills=>setForm(prev=>({...prev,skills}))}/>
                    <section className="panel">
                        <h2 className="mb-4 text-xl font-bold">Professional links</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {Object.entries({github:"GitHub",linkedin:"LinkedIn",portfolio:"Portfolio"}).map(([field,label])=>
                                <label className="hn-auth-label" key={field}>{label}<input className="field mt-2 font-normal" placeholder="https://" inputMode="url" name={field} value={form[field]} onChange={handleChange}/></label>)}
                        </div>
                        <div className="mt-5 border-t border-slate-200 pt-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-semibold">Projects, coding profiles & other links</h3>
                                <button type="button" className="text-sm font-semibold text-blue-700" disabled={form.additionalLinks.length>=40} onClick={()=>addItem("additionalLinks","")}>+ Add link</button>
                            </div>
                            <p className="my-2 text-xs text-slate-600">Check each destination before saving. Remove private or unwanted links.</p>
                            {form.additionalLinks.map((link,i)=><div className="mt-3 flex items-center gap-2" key={i}>
                                <input className="field min-w-0 text-sm" aria-label={"Additional link "+(i+1)} type="url" pattern="https?://.+" maxLength={1500} placeholder="https://" value={link}
                                    onChange={e=>{const value=e.target.value;setForm(prev=>({...prev,additionalLinks:prev.additionalLinks.map((url,j)=>j===i?value:url)}));}}/>
                                <button type="button" className="text-sm text-red-700" aria-label={"Remove link "+(i+1)} onClick={()=>removeItem("additionalLinks",i)}>Remove</button>
                            </div>)}
                        </div>
                    </section>
                    {["education","experience"].map(section=>{
                        const school=section==="education";
                        const fields=school?{institution:"Institution",degree:"Degree",fieldOfStudy:"Field of study",startYear:"Start year",endYear:"End year"}:{company:"Company",position:"Position",duration:"Duration",description:"Description"};
                        return <section key={section} className="panel space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-xl font-bold capitalize">{section}</h2>
                                <button type="button" className="text-sm font-semibold text-blue-700" onClick={()=>addItem(section,{})}>+ Add {section}</button>
                            </div>
                            {form[section].map((item,index)=><div key={index} className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                                {Object.entries(fields).map(([key,label])=>{
                                    if (key==="description") return <label key={key} className="hn-auth-label sm:col-span-2">Responsibilities and achievements
                                        <textarea rows={4} className="field mt-2 font-normal" value={item.description||""} onChange={e=>updateItem(section,index,key,e.target.value)}/>
                                    </label>;
                                    const year=key.endsWith("Year");
                                    return <label key={key} className="hn-auth-label">{label}
                                        <input type={year?"number":"text"} className="field mt-2 font-normal" value={item[key]??""}
                                            onChange={e=>updateItem(section,index,key,year?(e.target.value===""?null:Number(e.target.value)):e.target.value)}/>
                                    </label>;
                                })}
                                <button type="button" className="justify-self-start self-end py-3 text-sm text-red-700" onClick={()=>removeItem(section,index)}>Remove {section}</button>
                            </div>)}
                        </section>;
                    })}
                    <div className="flex justify-end"><button className="btn-primary">{saving?"Saving…":"Save profile"}</button></div>
                </fieldset>
            </form>
        </div>
    );
};

export default Profile;
