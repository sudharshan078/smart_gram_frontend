import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('theme') === 'dark' ||
            (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    });

    // Dark mode effect
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const toggleDarkMode = () => setDarkMode(prev => !prev);

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
            try {
               const payload = JSON.parse(atob(token.split('.')[1]));
               if(!user) {
                   api.get(`/users/${payload.sub}`).then(res => setUser(res.data)).catch(console.error)
               }
            } catch(e) {}
        } else {
            localStorage.removeItem('token');
            setUser(null);
        }
    }, [token]);

    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        setToken(res.data.access_token);
        return res.data;
    };

    const register = async (name, email, password) => {
        const res = await api.post('/auth/register', { name, email, password });
        return res.data;
    };

    const logout = () => {
        setToken(null);
        setUser(null);
    };

    const updateProfile = async (data) => {
        const res = await api.put('/users/profile', data);
        setUser(res.data);
        return res.data;
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, setUser, darkMode, toggleDarkMode, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};
