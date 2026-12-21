import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {

    const { user } = useAuth();

    const candidateLinks = [
        { name: "Overview", path: "/candidate" },
        { name: "My Applications", path: "/candidate/applications" },
        { name: "My Profile", path: "/candidate/profile" },
        { name: "Resume Match", path: "/candidate/resume-match" },
        { name: "Browse Jobs", path: "/jobs" }
    ];

    const recruiterLinks = [
        { name: "Overview", path: "/recruiter" },
        { name: "Companies", path: "/recruiter/companies" },
        { name: "Post Job", path: "/recruiter/post-job" },
        { name: "Manage Jobs", path: "/recruiter/jobs" }
    ];

    const links = user.role === "recruiter"
        ? recruiterLinks
        : candidateLinks;

    return (
        <div className="mx-auto flex max-w-7xl flex-col
            gap-6 px-4 py-8 md:flex-row">

            <aside className="panel h-fit w-full md:w-64 md:shrink-0">

                <h2 className="mb-5 text-xl font-bold capitalize">
                    {user.role} Dashboard
                </h2>

                <div className="flex flex-col gap-2">

                    {links.map((link) => (

                        <NavLink
                            key={link.path}
                            to={link.path}
                            end
                            className={({ isActive }) =>
                                `rounded-lg px-4 py-3 ${
                                    isActive
                                    ? "bg-blue-600 text-white"
                                    : "hover:bg-slate-100"
                                }`
                            }
                        >
                            {link.name}
                        </NavLink>

                    ))}

                </div>

            </aside>

            <main className="min-w-0 flex-1">
                <Outlet />
            </main>

        </div>
    );
};

export default DashboardLayout;