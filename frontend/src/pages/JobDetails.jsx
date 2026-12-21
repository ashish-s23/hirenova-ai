import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { getError } from "../api/axios";
import toast from "react-hot-toast";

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

    return (
        <div className="container-page">

            <div className="panel space-y-6">

                {job.isDemo && <div role="note" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Demo job.</strong> This fictional listing is provided to explore the platform. It does not accept real applications; salary and requirements are illustrative.</div>}
                <h1 className="text-3xl font-bold">
                    {job.title}
                </h1>

                <p className="text-xl text-blue-600">
                    {job.company?.name}
                </p>

                <div className="grid gap-4 rounded-xl
                    bg-slate-100 p-5 sm:grid-cols-2">

                    <p>Location: {job.location}</p>
                    <p>Job Type: {job.jobType}</p>
                    <p>Salary: ₹{job.salary?.toLocaleString("en-IN")}/year</p>
                    <p>Experience: {job.experience} years</p>
                    <p>Openings: {job.position}</p>
                    <p>Status: {job.status}</p>

                </div>

                <h2 className="text-xl font-bold">
                    Job Description
                </h2>

                <p className="whitespace-pre-wrap">
                    {job.description}
                </p>

                <h2 className="text-xl font-bold">
                    Required Skills
                </h2>

                <div className="flex flex-wrap gap-2">

                    {job.requirements?.map((skill, i) => (

                        <span key={i} className="rounded-full
                            bg-blue-100 px-4 py-2 text-blue-700">

                            {skill}

                        </span>

                    ))}

                </div>

                {user?.role === "candidate" && job.status === "open" && (
                    <Link to={`/candidate/resume-match?job=${job._id}`} className="btn-secondary inline-flex mr-3">
                        Compare my resume
                    </Link>
                )}

                {!job.isDemo && (!user || user.role === "candidate") && (

                    <button
                        onClick={applyJob}
                        disabled={
                            applied ||
                            submitting ||
                            job.status !== "open"
                        }
                        className="btn-primary"
                    >
                        {applied
                            ? "Already Applied"
                            : job.status !== "open"
                            ? "Applications Closed"
                            : submitting
                            ? "Applying..."
                            : "Apply Now"}
                    </button>

                )}

            </div>

        </div>
    );
};

export default JobDetails;