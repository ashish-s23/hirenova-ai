import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getError } from "../api/axios";
import toast from "react-hot-toast";

const Register = () => {

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "candidate"
    });

    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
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

            await register(form);

            toast.success("Registration successful");
            navigate("/login");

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
                    Create Account
                </h1>

                <input
                    name="name"
                    placeholder="Full name"
                    className="field"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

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
                    minLength={8}
                    required
                />

                <label className="block font-medium">
                    Register as
                </label>

                <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="field"
                >
                    <option value="candidate">Candidate</option>
                    <option value="recruiter">Recruiter</option>
                </select>

                <button
                    disabled={loading}
                    className="btn-primary w-full"
                >
                    {loading ? "Registering..." : "Register"}
                </button>

                <p className="text-center">
                    Already registered?{" "}

                    <Link to="/login"
                        className="text-blue-600">
                        Login
                    </Link>
                </p>

            </form>

        </div>
    );
};

export default Register;