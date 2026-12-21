import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Navbar = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully");
        navigate("/login");
    };

    return (
        <nav className="sticky top-0 z-50 border-b bg-white">

            <div className="mx-auto flex max-w-7xl flex-wrap
                items-center justify-between gap-4 px-5 py-4">

                <Link to="/" className="flex items-center gap-2
                    text-2xl font-bold">

                    <BriefcaseBusiness className="text-blue-600" />

                    HireNova<span className="text-blue-600">AI</span>

                </Link>

                <div className="flex flex-wrap items-center gap-5">

                    <Link to="/">Home</Link>
                    <Link to="/jobs">Jobs</Link>

                    {user ? (
                        <>
                           <Link to={
    user.role === "admin"
        ? "/admin"
        : user.role === "recruiter"
        ? "/recruiter"
        : "/candidate"
}>

    Dashboard

</Link>

                            <span className="font-medium">
                                {user.name}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="btn-secondary"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>

                            <Link to="/register"
                                className="btn-primary">
                                Register
                            </Link>
                        </>
                    )}

                </div>

            </div>

        </nav>
    );
};

export default Navbar;