import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const ManageJobs = () => {

    const [jobs, setJobs] = useState([]);

    const fetchJobs = async () => {

        try {

            const res = await api.get("/job/my-jobs");

            setJobs(res.data.jobs || []);

        } catch (error) {

            toast.error(getError(error));
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const deleteJob = async (id) => {

        if (!window.confirm("Delete this job?")) return;

        try {

            await api.delete(`/job/${id}`);

            toast.success("Job deleted");

            fetchJobs();

        } catch (error) {

            toast.error(getError(error));
        }
    };

    const toggleStatus = async (job) => {

        try {

            await api.put(`/job/${job._id}`, {
                status: job.status === "open" ? "closed" : "open"
            });

            toast.success("Job status updated");

            fetchJobs();

        } catch (error) {

            toast.error(getError(error));
        }
    };

    return (
        <div>

            <div className="mb-6 flex flex-wrap
                items-center justify-between gap-3">

                <h1 className="text-3xl font-bold">
                    Manage Jobs
                </h1>

                <Link to="/recruiter/post-job"
                    className="btn-primary">

                    + Post Job

                </Link>

            </div>

            <div className="space-y-4">

                {jobs.map(job => (

                    <div key={job._id} className="panel">

                        <h2 className="text-xl font-bold">
                            {job.title}
                        </h2>

                        <p className="text-slate-500">
                            {job.company?.name} | {job.location}
                        </p>

                        <p className="mt-2 capitalize">
                            Status: {job.status}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">

                            <Link
                                to={`/recruiter/applicants/${job._id}`}
                                className="btn-primary"
                            >
                                View Applicants
                            </Link>

                            <Link
                                to={`/recruiter/edit-job/${job._id}`}
                                className="btn-secondary"
                            >
                                Edit
                            </Link>

                            <button
                                onClick={() => toggleStatus(job)}
                                className="btn-secondary"
                            >
                                {job.status === "open"
                                    ? "Close Job"
                                    : "Reopen Job"}
                            </button>

                            <button
                                onClick={() => deleteJob(job._id)}
                                className="text-red-600"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                ))}

                {jobs.length === 0 && (
                    <p>No jobs posted yet.</p>
                )}

            </div>

        </div>
    );
};

export default ManageJobs;