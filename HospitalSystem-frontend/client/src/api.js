import axios from 'axios';

// Ensure this matches your dotnet run port!
const API_URL = 'http://localhost:5127/api'; 

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;