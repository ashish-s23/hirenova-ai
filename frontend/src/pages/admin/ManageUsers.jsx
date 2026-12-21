import { useEffect, useState } from "react";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const ManageUsers = () => {

    const [users, setUsers] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [role, setRole] = useState("");

    const fetchUsers = async (filters = {}) => {

        try {

            const res = await api.get("/admin/users", {
                params: filters
            });

            setUsers(res.data.users || []);

        } catch (error) {

            toast.error(getError(error));
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const toggleStatus = async (user) => {

        if (!window.confirm(
            `${user.isBlocked ? "Unblock" : "Block"} this user?`
        )) return;

        try {

            const res = await api.put(
                `/admin/users/${user._id}/status`,
                {
                    isBlocked: !user.isBlocked
                }
            );

            toast.success(res.data.message);

            fetchUsers({ keyword, role });

        } catch (error) {

            toast.error(getError(error));
        }
    };

    return (

        <div className="space-y-6">

            <h1 className="text-3xl font-bold">
                User Management
            </h1>

            <form
                onSubmit={e => {
                    e.preventDefault();
                    fetchUsers({ keyword, role });
                }}
                className="panel grid gap-3 md:grid-cols-3"
            >

                <input
                    className="field"
                    placeholder="Search name or email"
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                />

                <select
                    className="field"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                >

                    <option value="">All Roles</option>
                    <option value="candidate">Candidate</option>
                    <option value="recruiter">Recruiter</option>
                    <option value="admin">Admin</option>

                </select>

                <button className="btn-primary">
                    Search
                </button>

            </form>

            <div className="panel overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-slate-100">

                        <tr>

                            {["Name", "Email", "Role",
                                "Status", "Action"].map(item => (

                                <th key={item} className="p-4">
                                    {item}
                                </th>

                            ))}

                        </tr>

                    </thead>

                    <tbody>

                        {users.map(user => (

                            <tr key={user._id} className="border-b">

                                <td className="p-4">{user.name}</td>

                                <td className="p-4">{user.email}</td>

                                <td className="p-4 capitalize">
                                    {user.role}
                                </td>

                                <td className="p-4">

                                    <span className={
                                        user.isBlocked
                                        ? "text-red-600"
                                        : "text-green-600"
                                    }>

                                        {user.isBlocked
                                            ? "Blocked"
                                            : "Active"}

                                    </span>

                                </td>

                                <td className="p-4">

                                    {user.role !== "admin" ? (

                                        <button
                                            onClick={() => toggleStatus(user)}
                                            className="btn-secondary"
                                        >

                                            {user.isBlocked
                                                ? "Unblock"
                                                : "Block"}

                                        </button>

                                    ) : "Protected"}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {users.length === 0 && (
                    <p className="py-6 text-center">
                        No users found.
                    </p>
                )}

            </div>

        </div>
    );
};

export default ManageUsers;