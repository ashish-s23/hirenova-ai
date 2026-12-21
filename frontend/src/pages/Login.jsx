import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getError } from "../api/axios";
import toast from "react-hot-toast";

const Login = () => {

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setLoading(true);

        try {

            const user = await login(form);

            toast.success("Login successful");

           if (user.role === "admin") {

    navigate("/admin");

} else if (user.role === "recruiter") {

    navigate("/recruiter");

} else {

    navigate("/candidate");
}

        } catch (error) {

            toast.error(getError(error));

        } finally {

            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-md px-4 py-16">

            <form onSubmit={handleSubmit}
                className="panel space-y-5">

                <h1 className="text-center text-3xl font-bold">
                    Welcome Back
                </h1>

                <p className="text-center text-slate-500">
                    Login to your HireNova AI account
                </p>

                <input
                    type="email"
                    name="email"
                    placeholder="Email address"
                    className="field"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    className="field"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                <button
                    disabled={loading}
                    className="btn-primary w-full"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                <p className="text-center">
                    Don't have an account?{" "}

                    <Link to="/register"
                        className="text-blue-600">
                        Register
                    </Link>
                </p>

            </form>

        </div>
    );
};

export default Login;