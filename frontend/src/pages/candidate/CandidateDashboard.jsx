import { Link } from "react-router-dom";
import { FileSearch, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const CandidateDashboard = () => {

    const { user } = useAuth();

    const [applications, setApplications] = useState([]);

    useEffect(() => {

        api.get("/application/my-applications")
            .then(res => {
                setApplications(res.data.applications || []);
            })
            .catch(error => toast.error(getError(error)));

    }, []);

    const stats = [
        {
            name: "Total Applications",
            value: applications.length
        },
        ...["pending", "shortlisted", "accepted", "rejected"]
            .map(status => ({
                name: status,
                value: applications.filter(
                    app => app.status === status
                ).length
            }))
    ];

    return (
        <div>

            <h1 className="mb-2 text-3xl font-bold">
                Welcome, {user.name}
            </h1>

            <p className="mb-6 text-slate-500">
                Manage your career opportunities.
            </p>

            <section className="mb-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-slate-900 p-6 text-white">
                <div><FileSearch className="mb-3 text-blue-300" size={27} /><h2 className="text-xl font-bold">Find your skill match</h2><p className="mt-1 text-sm text-slate-300">Compare your uploaded PDF with open jobs and identify skills to learn.</p></div>
                <Link to="/candidate/resume-match" className="btn-primary inline-flex items-center gap-2">Resume workspace <ArrowRight size={16} /></Link>
            </section>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {stats.map(stat => (

                    <div key={stat.name} className="panel">

                        <p className="capitalize text-slate-500">
                            {stat.name}
                        </p>

                        <h2 className="mt-3 text-4xl
                            font-bold text-blue-600">

                            {stat.value}

                        </h2>

                    </div>

                ))}

            </div>

            <div className="panel mt-6">

                <h2 className="mb-4 text-xl font-bold">
                    Recent Applications
                </h2>

                {applications.slice(0, 5).map(app => (

                    <div key={app._id}
                        className="flex justify-between border-b py-4">

                        <div>
                            <h3 className="font-semibold">
                                {app.job?.title || "Unavailable Job"}
                            </h3>

                            <p className="text-sm text-slate-500">
                                {app.job?.company?.name}
                            </p>
                        </div>

                        <span className="capitalize">
                            {app.status}
                        </span>

                    </div>

                ))}

                {applications.length === 0 && (
                    <p>No applications yet.</p>
                )}

            </div>

        </div>
    );
};

export default CandidateDashboard;