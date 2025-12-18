import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api'; // <--- We need this to make the API call!

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // Added loading state for better UX

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                // Check if token is expired
                if (decoded.exp * 1000 < Date.now()) {
                    localStorage.removeItem('token');
                    setUser(null);
                } else {
                    setUser({
                        id: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
                        role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
                        name: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"]
                    });
                }
            } catch (error) {
                localStorage.removeItem('token');
                setUser(null);
            }
        }
        setLoading(false);
    }, []);

    // FIX: login now accepts email/password, does the API call, handles the token
    const login = async (email, password) => {
        // 1. Send credentials to Backend
        const res = await api.post('/Auth/login', { email, password });
        
        // 2. Get the token from the response
        const token = res.data.token;

        // 3. Save and Decode
        localStorage.setItem('token', token);
        const decoded = jwtDecode(token);
        
        setUser({
            id: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
            role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
            name: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"]
        });
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        window.location.href = '/';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};