import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const checkAuth = async () => {

            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {

                const res = await api.get("/auth/profile");

                setUser(res.data.user);

            } catch (error) {

                localStorage.removeItem("token");
                setUser(null);

            } finally {

                setLoading(false);
            }
        };

        checkAuth();

    }, []);

    const login = async (formData) => {

        const res = await api.post(
            "/auth/login",
            formData
        );

        localStorage.setItem("token", res.data.token);

        setUser(res.data.user);

        return res.data.user;
    };

    const register = async (formData) => {

        const res = await api.post(
            "/auth/register",
            formData
        );

        return res.data;
    };

    const logout = () => {

        localStorage.removeItem("token");

        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            register,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);