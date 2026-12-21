import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api, {
    getError,
    downloadFile
} from "../../api/axios";

import toast from "react-hot-toast";

const Applicants = () => {

    const { id } = useParams();

    const [applications, setApplications] = useState([]);
    const [job, setJob] = useState(null);
    const [profile, setProfile] = useState(null);

    const fetchApplicants = async () => {

        try {

            const res = await api.get(
                `/application/applicants/${id}`
            );

            setApplications(res.data.applications || []);
            setJob(res.data.job);

        } catch (error) {

            toast.error(getError(error));
        }
    };

    useEffect(() => {

        setProfile(null);
        fetchApplicants();

    }, [id]);

    const updateStatus = async (applicationId, status) => {

        try {

            await api.put(
                `/application/status/${applicationId}`,
                { status }
            );

            toast.success("Application status updated");

            fetchApplicants();

        } catch (error) {

            toast.error(getError(error));
        }
    };

    const viewProfile = async (applicationId) => {

        try {

            const res = await api.get(
                `/profile/applicant/${applicationId}`
            );

            setProfile(res.data.profile);

        } catch (error) {

            setProfile(null);
            toast.error(getError(error));
        }
    };

    const downloadResume = async (applicationId) => {

        try {

            await downloadFile(
                `/profile/applicant/${applicationId}/resume`,
                "candidate-resume.pdf"
            );

        } catch (error) {

            toast.error("Resume unavailable or access denied");
        }
    };

    return (
        <div>

            <h1 className="mb-2 text-3xl font-bold">
                Job Applicants
            </h1>

            <p className="mb-6 text-slate-500">
                {job?.title} | {applications.length} Applicants
            </p>

            <div className="panel overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-slate-100">

                        <tr>

                            {["Candidate", "Status", "Actions"]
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

                                    <p className="font-medium">
                                        {app.applicant?.name}
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        {app.applicant?.email}
                                    </p>

                                </td>

                                <td className="p-4">

                                    <select
                                        value={app.status}
                                        onChange={e => updateStatus(
                                            app._id,
                                            e.target.value
                                        )}
                                        className="field min-w-32"
                                    >

                                        {["pending", "shortlisted",
                                            "accepted", "rejected"].map(status => (

                                            <option key={status} value={status}>
                                                {status}
                                            </option>

                                        ))}

                                    </select>

                                </td>

                                <td className="p-4">

                                    <div className="flex flex-col gap-2">

                                        <button
                                            onClick={() => viewProfile(app._id)}
                                            className="text-blue-600"
                                        >
                                            View Profile
                                        </button>

                                        <button
                                            onClick={() => downloadResume(app._id)}
                                            className="text-blue-600"
                                        >
                                            Download Resume
                                        </button>

                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {applications.length === 0 && (
                    <p className="py-8 text-center">
                        No applications received.
                    </p>
                )}

            </div>

            {profile && (

                <div className="panel mt-6 space-y-3">

                    <div className="flex justify-between">

                        <h2 className="text-xl font-bold">
                            Candidate Profile
                        </h2>

                        <button onClick={() => setProfile(null)}>
                            Close
                        </button>

                    </div>

                    <p>Name: {profile.userId?.name}</p>
                    <p>Email: {profile.userId?.email}</p>
                    <p>Bio: {profile.bio}</p>
                    <p>Location: {profile.location}</p>
                    <p>Skills: {profile.skills?.join(", ")}</p>

                    <h3 className="font-bold">Education</h3>

                    {profile.education?.map((item, i) => (
                        <p key={i}>
                            {item.degree} - {item.institution}
                        </p>
                    ))}

                    <h3 className="font-bold">Experience</h3>

                    {profile.experience?.map((item, i) => (
                        <p key={i}>
                            {item.position} - {item.company}
                        </p>
                    ))}

                </div>

            )}

        </div>
    );
};

export default Applicants;