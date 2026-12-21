import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const ManageAllJobs = () => {

    const [jobs, setJobs] = useState([]);
    const [status, setStatus] = useState("");

    const fetchJobs = async () => {

        try {

            const res = await api.get("/admin/jobs");

            setJobs(res.data.jobs || []);

        } catch (error) {

            toast.error(getError(error));
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const toggleStatus = async (job) => {

        const newStatus = job.status === "open"
            ? "closed"
            : "open";

        if (!window.confirm(
            `Change job status to ${newStatus}?`
        )) return;

        try {

            await api.put(
                `/admin/jobs/${job._id}/status`,
                { status: newStatus }
            );

            toast.success("Job status updated");

            fetchJobs();

        } catch (error) {

            toast.error(getError(error));
        }
    };

    const filtered = jobs.filter(job =>
        !status || job.status === status
    );

    return (

        <div className="space-y-6">

            <h1 className="text-3xl font-bold">
                Job Moderation
            </h1>

            <select
                className="field"
                value={status}
                onChange={e => setStatus(e.target.value)}
            >

                <option value="">All Jobs</option>
                <option value="open">Open Jobs</option>
                <option value="closed">Closed Jobs</option>

            </select>

            {filtered.map(job => (

                <div key={job._id}
                    className="panel space-y-3">

                    <div className="flex justify-between gap-3">

                        <h2 className="text-xl font-bold">
                            {job.title}
                        </h2>

                        <span className={
                            job.status === "open"
                            ? "text-green-600"
                            : "text-red-600"
                        }>
                            {job.status}
                        </span>

                    </div>

                    <p>{job.company?.name} | {job.location}</p>

                    <p>
                        Salary: ₹{job.salary?.toLocaleString("en-IN")}
                    </p>

                    <p className="text-slate-500">
                        Posted by: {job.createdBy?.name || "N/A"}
                    </p>

                    <div className="flex flex-wrap gap-3">

                        <Link
                            to={`/jobs/${job._id}`}
                            className="btn-primary"
                        >
                            View Job
                        </Link>

                        <button
                            onClick={() => toggleStatus(job)}
                            className="btn-secondary"
                        >

                            {job.status === "open"
                                ? "Close Job"
                                : "Reopen Job"}

                        </button>

                    </div>

                </div>

            ))}

            {filtered.length === 0 && (
                <p>No jobs found.</p>
            )}

        </div>
    );
};

export default ManageAllJobs;