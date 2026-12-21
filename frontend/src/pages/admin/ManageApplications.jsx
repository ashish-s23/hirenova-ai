import { useEffect, useState } from "react";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const ManageApplications = () => {

    const [applications, setApplications] = useState([]);
    const [status, setStatus] = useState("");

    useEffect(() => {

        api.get("/admin/applications")

            .then(res => {
                setApplications(res.data.applications || []);
            })

            .catch(error => {
                toast.error(getError(error));
            });

    }, []);

    const filtered = applications.filter(app =>
        !status || app.status === status
    );

    const colors = {
        pending: "bg-yellow-100 text-yellow-700",
        shortlisted: "bg-blue-100 text-blue-700",
        accepted: "bg-green-100 text-green-700",
        rejected: "bg-red-100 text-red-700"
    };

    return (

        <div className="space-y-6">

            <h1 className="text-3xl font-bold">
                Application Monitoring
            </h1>

            <select
                className="field"
                value={status}
                onChange={e => setStatus(e.target.value)}
            >

                <option value="">All Applications</option>
                <option value="pending">Pending</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>

            </select>

            <div className="panel overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-slate-100">

                        <tr>

                            {["Candidate", "Job", "Company",
                                "Date", "Status"].map(item => (

                                <th key={item} className="p-4">
                                    {item}
                                </th>

                            ))}

                        </tr>

                    </thead>

                    <tbody>

                        {filtered.map(app => (

                            <tr key={app._id} className="border-b">

                                <td className="p-4">
                                    {app.applicant?.name || "N/A"}
                                </td>

                                <td className="p-4">
                                    {app.job?.title || "N/A"}
                                </td>

                                <td className="p-4">
                                    {app.job?.company?.name || "N/A"}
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

                {filtered.length === 0 && (
                    <p className="py-6 text-center">
                        No applications found.
                    </p>
                )}

            </div>

        </div>
    );
};

export default ManageApplications;