import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Briefcase, Users, Target } from "lucide-react";
import api, { getError } from "../api/axios";
import JobCard from "../components/JobCard";
import toast from "react-hot-toast";

const Home = () => {

    const [keyword, setKeyword] = useState("");
    const [jobs, setJobs] = useState([]);

    const navigate = useNavigate();

    useEffect(() => {

        const fetchJobs = async () => {

            try {

                const res = await api.get("/job");

                setJobs((res.data.jobs || []).slice(0, 6));

            } catch (error) {

                toast.error(getError(error));
            }
        };

        fetchJobs();

    }, []);

    const handleSearch = (e) => {

        e.preventDefault();

        navigate(`/jobs?keyword=${encodeURIComponent(keyword)}`);
    };

    return (
        <>

            <section className="bg-linear-to-br from-slate-950
                to-blue-900 px-5 py-24 text-center text-white">

                <span className="rounded-full bg-blue-500/20
                    px-4 py-2 text-sm">

                    Your next opportunity starts here

                </span>

                <h1 className="mx-auto mt-6 max-w-4xl
                    text-4xl font-bold md:text-6xl">

                    Find Your Dream Job with{" "}

                    <span className="text-blue-400">
                        HireNova AI
                    </span>

                </h1>

                <p className="mx-auto mt-5 max-w-2xl text-slate-300">
                    Explore career opportunities, connect with recruiters
                    and manage your job applications in one place.
                </p>

                <form onSubmit={handleSearch}
                    className="mx-auto mt-8 flex max-w-xl gap-2
                    rounded-xl bg-white p-2">

                    <input
                        className="min-w-0 flex-1 px-3
                        text-slate-900 outline-none"
                        placeholder="Search job title or skills"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />

                    <button className="btn-primary flex
                        items-center gap-2">

                        <Search size={18} />
                        Search

                    </button>

                </form>

            </section>

            <section className="container-page">

                <div className="grid gap-5 md:grid-cols-3">

                    {[
                        {
                            Icon: Briefcase,
                            title: "Find Jobs",
                            text: "Explore jobs across different industries."
                        },
                        {
                            Icon: Users,
                            title: "Connect with Recruiters",
                            text: "Apply directly to available opportunities."
                        },
                        {
                            Icon: Target,
                            title: "Track Applications",
                            text: "Monitor your application status."
                        }
                    ].map(({ Icon, title, text }) => (

                        <div key={title} className="panel">

                            <Icon className="mb-4 text-blue-600"
                                size={32} />

                            <h2 className="text-xl font-bold">
                                {title}
                            </h2>

                            <p className="mt-2 text-slate-500">
                                {text}
                            </p>

                        </div>

                    ))}

                </div>

                <div className="my-8 flex items-center justify-between">

                    <h2 className="text-3xl font-bold">
                        Latest Jobs
                    </h2>

                    <Link to="/jobs" className="text-blue-600">
                        View all jobs →
                    </Link>

                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                    {jobs.map(job => (
                        <JobCard key={job._id} job={job} />
                    ))}

                </div>

                {jobs.length === 0 && (
                    <p>No jobs available yet.</p>
                )}

            </section>

        </>
    );
};

export default Home;