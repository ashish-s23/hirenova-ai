import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const RecruiterDashboard = () => {

    const { user } = useAuth();

    const [companies, setCompanies] = useState([]);
    const [jobs, setJobs] = useState([]);

    useEffect(() => {

        const fetchData = async () => {

            try {

                const [companyRes, jobRes] = await Promise.all([
                    api.get("/company/my-companies"),
                    api.get("/job/my-jobs")
                ]);

                setCompanies(companyRes.data.companies || []);
                setJobs(jobRes.data.jobs || []);

            } catch (error) {

                toast.error(getError(error));
            }
        };

        fetchData();

    }, []);

    const stats = [
        {
            name: "Total Companies",
            value: companies.length
        },
        {
            name: "Total Jobs",
            value: jobs.length
        },
        {
            name: "Active Jobs",
            value: jobs.filter(job => job.status === "open").length
        },
        {
            name: "Closed Jobs",
            value: jobs.filter(job => job.status === "closed").length
        }
    ];

    return (
        <div>

            <h1 className="text-3xl font-bold">
                Welcome, {user.name}
            </h1>

            <p className="mb-6 mt-2 text-slate-500">
                Manage your recruitment activities.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">

                {stats.map(stat => (

                    <div key={stat.name} className="panel">

                        <p className="text-slate-500">
                            {stat.name}
                        </p>

                        <h2 className="mt-3 text-4xl
                            font-bold text-blue-600">

                            {stat.value}

                        </h2>

                    </div>

                ))}

            </div>

        </div>
    );
};

export default RecruiterDashboard;