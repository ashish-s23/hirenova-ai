import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { getError } from "../api/axios";
import JobCard from "../components/JobCard";
import toast from "react-hot-toast";

const Jobs = () => {

    const [params] = useSearchParams();

    const [filters, setFilters] = useState({
        keyword: params.get("keyword") || "",
        location: "",
        jobType: ""
    });

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchJobs = async (searchFilters) => {

        setLoading(true);

        try {

            const res = await api.get("/job", {
                params: searchFilters
            });

            setJobs(res.data.jobs || []);

        } catch (error) {

            toast.error(getError(error));

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs(filters);
    }, []);

    const handleChange = (e) => {

        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="container-page">

            <h1 className="mb-6 text-3xl font-bold">
                Explore Jobs
            </h1>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    fetchJobs(filters);
                }}
                className="panel mb-8 grid gap-3 md:grid-cols-4"
            >

                <input
                    name="keyword"
                    placeholder="Job title or skill"
                    value={filters.keyword}
                    onChange={handleChange}
                    className="field"
                />

                <input
                    name="location"
                    placeholder="Location"
                    value={filters.location}
                    onChange={handleChange}
                    className="field"
                />

                <select
                    name="jobType"
                    value={filters.jobType}
                    onChange={handleChange}
                    className="field"
                >
                    <option value="">All Job Types</option>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                </select>

                <button className="btn-primary">
                    Search Jobs
                </button>

            </form>

            <p className="mb-5 text-slate-500">
                {jobs.length} jobs found
            </p>

            {loading ? (

                <p>Loading jobs...</p>

            ) : (

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                    {jobs.map(job => (
                        <JobCard key={job._id} job={job} />
                    ))}

                </div>
            )}

            {!loading && jobs.length === 0 && (
                <div className="panel text-center">
                    No matching jobs found.
                </div>
            )}

        </div>
    );
};

export default Jobs;