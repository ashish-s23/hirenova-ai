import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const MyApplications = () => {

    const [applications, setApplications] = useState([]);

    useEffect(() => {

        api.get("/application/my-applications")
            .then(res => {
                setApplications(res.data.applications || []);
            })
            .catch(error => toast.error(getError(error)));

    }, []);

    const colors = {
        pending: "bg-yellow-100 text-yellow-700",
        shortlisted: "bg-blue-100 text-blue-700",
        accepted: "bg-green-100 text-green-700",
        rejected: "bg-red-100 text-red-700"
    };

    return (
        <div>

            <h1 className="mb-6 text-3xl font-bold">
                My Applications
            </h1>

            <div className="panel overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-slate-100">

                        <tr>
                            {["Job", "Company", "Applied Date", "Status"]
                                .map(title => (
                                    <th key={title} className="p-4">
                                        {title}
                                    </th>
                                ))}
                        </tr>

                    </thead>

                    <tbody>

                        {applications.map(app => (

                            <tr key={app._id} className="border-b">

                                <td className="p-4">

                                    {app.job ? (
                                        <Link
                                            to={`/jobs/${app.job._id}`}
                                            className="text-blue-600"
                                        >
                                            {app.job.title}
                                        </Link>
                                    ) : "Unavailable Job"}

                                </td>

                                <td className="p-4">
                                    {app.job?.company?.name}
                                </td>

                                <td className="p-4">
                                    {new Date(app.createdAt)
                                        .toLocaleDateString("en-IN")}
                                </td>

                                <td className="p-4">

                                    <span className={`rounded-full
                                        px-3 py-1 text-sm capitalize
                                        ${colors[app.status] || ""}`}>

                                        {app.status}

                                    </span>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {applications.length === 0 && (
                    <p className="py-8 text-center">
                        You haven't applied for any jobs.
                    </p>
                )}

            </div>

        </div>
    );
};

export default MyApplications;