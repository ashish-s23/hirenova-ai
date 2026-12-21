import { Link } from "react-router-dom";

import {
    MapPin,
    Briefcase,
    IndianRupee
} from "lucide-react";

const JobCard = ({ job }) => {

    return (
        <div className="panel flex flex-col gap-4
            transition hover:shadow-lg">

            <div>
                <h2 className="text-xl font-bold">
                    {job.title}
                </h2>

                <p className="text-slate-500">
                    {job.company?.name || "Company"}
                </p>
            </div>

            <div className="flex flex-wrap gap-3 text-sm">

                <span className="flex items-center gap-1">
                    <MapPin size={16} />
                    {job.location}
                </span>

                <span className="flex items-center gap-1">
                    <Briefcase size={16} />
                    {job.jobType}
                </span>

                <span className="flex items-center gap-1">
                    <IndianRupee size={16} />
                    {job.salary?.toLocaleString("en-IN")}/year
                </span>

            </div>

            <p className="line-clamp-2 text-slate-600">
                {job.description}
            </p>

            <div className="flex flex-wrap gap-2">

                {job.requirements?.slice(0, 4).map((skill, i) => (
                    <span key={i} className="rounded-full
                        bg-blue-50 px-3 py-1 text-sm text-blue-700">

                        {skill}

                    </span>
                ))}

            </div>

            <Link
                to={`/jobs/${job._id}`}
                className="btn-primary mt-auto text-center"
            >
                View Details
            </Link>

        </div>
    );
};

export default JobCard;