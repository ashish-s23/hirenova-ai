import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const getError = (error) => {
    return error.response?.data?.message ||
        "Something went wrong";
};

export const downloadFile = async (url, filename) => {
    const response = await api.get(url, {
        responseType: "blob"
    });

    const fileURL = URL.createObjectURL(response.data);
    const link = document.createElement("a");

    link.href = fileURL;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(fileURL), 1000);
};

export default api;