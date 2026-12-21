import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { getError } from "../api/axios";
import toast from "react-hot-toast";
import { ArrowLeft, Briefcase, MapPin, FileSearch, Building2 } from "lucide-react";

const JobDetails = () => {

    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applied, setApplied] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {

        const fetchJob = async () => {

            try {

                const res = await api.get(`/job/${id}`);

                setJob(res.data.job);

            } catch (error) {

                toast.error(getError(error));

            } finally {

                setLoading(false);
            }
        };

        fetchJob();

    }, [id]);

    useEffect(() => {

        setApplied(false);

        if (user?.role === "candidate") {

            api.get("/application/my-applications")
                .then(res => {

                    const exists = res.data.applications?.some(
                        item => item.job?._id === id
                    );

                    setApplied(Boolean(exists));
                })
                .catch(error => toast.error(getError(error)));
        }

    }, [id, user]);

    const applyJob = async () => {

        if (!user) {
            navigate("/login");
            return;
        }

        setSubmitting(true);

        try {

            await api.post(`/application/apply/${id}`);

            setApplied(true);

            toast.success("Job applied successfully");

        } catch (error) {

            if (error.response?.status === 409) {
                setApplied(true);
            }

            toast.error(getError(error));

        } finally {

            setSubmitting(false);
        }
    };

    if (loading) return <p className="p-8">Loading...</p>;

    if (!job) return <p className="p-8">Job not found</p>;

    const facts = [
        ["Location", job.location], ["Job type", job.jobType],
        [job.isDemo ? "Illustrative salary" : "Annual salary", job.salary == null ? "Not specified" : "₹" + job.salary.toLocaleString("en-IN") + " / year"],
        ["Experience", job.experience === 0 ? "Entry level" : job.experience + " years"],
        ["Openings", job.position], ["Status", job.status],
    ];
    return (
        <div className="container-page !pb-14">
            <Link to="/jobs" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline"><ArrowLeft size={17}/> Back to jobs</Link>
            <section className="hn-page-head mb-6">
                <div className="mb-5 flex items-center gap-3"><span className="hn-icon-box !bg-white"><Building2 size={23}/></span><span className="font-semibold">{job.company?.name || "Company"}</span>{job.isDemo && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Demo job</span>}</div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{job.title}</h1>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600"><span className="inline-flex items-center gap-1.5"><MapPin size={16}/>{job.location}</span><span className="inline-flex items-center gap-1.5"><Briefcase size={16}/>{job.jobType}</span></div>
            </section>
            {job.isDemo && <div role="note" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Demo job.</strong> This fictional listing is provided to explore the platform. It does not accept real applications; salary and requirements are illustrative.</div>}
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <section className="panel space-y-7">
                    <div><h2 className="text-xl font-bold tracking-tight">About the role</h2><p className="mt-4 whitespace-pre-wrap leading-relaxed text-slate-600">{job.description}</p></div>
                    <div className="border-t border-slate-100 pt-6"><h2 className="text-xl font-bold tracking-tight">Required skills</h2><div className="mt-4 flex flex-wrap gap-2">{job.requirements?.map((skill,i)=><span key={i} className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-800">{skill}</span>)}</div></div>
                </section>
                <aside className="panel space-y-5">
                    <h2 className="text-lg font-bold tracking-tight">Role overview</h2>
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-5">{facts.map(([label,value])=><div key={label}><dt className="text-xs font-medium text-slate-500">{label}</dt><dd className="mt-1 text-sm font-semibold capitalize">{value ?? "Not specified"}</dd></div>)}</dl>
                    {user?.role==="candidate" && job.status==="open" && <Link to={"/candidate/resume-match?job="+job._id} className="btn-secondary flex w-full items-center justify-center gap-2 !px-3"><FileSearch size={18}/> Compare my resume</Link>}
                    {!job.isDemo && (!user || user.role==="candidate") && <button onClick={applyJob} disabled={applied || submitting || job.status!=="open"} className="btn-primary w-full">{applied ? "Already Applied" : job.status!=="open" ? "Applications Closed" : submitting ? "Applying..." : "Apply Now"}</button>}
                </aside>
            </div>
        </div>
    );
};

export default JobDetails;
