import React, { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ChatDashboard from './pages/ChatDashboard';

const ProtectedRoute = ({ children }) => {
    const { token } = useContext(AuthContext);
    if (!token) return <Navigate to="/login" />;
    return children;
};

const AppRoutes = () => {
    const { token } = useContext(AuthContext);

    useEffect(() => {
        document.title = 'Smart Gram — AI Messaging';
    }, []);

    return (
        <Routes>
            <Route path="/login" element={token ? <Navigate to="/" /> : <Login />} />
            <Route path="/register" element={token ? <Navigate to="/" /> : <Register />} />
            <Route path="/" element={
                <ProtectedRoute>
                    <ChatProvider>
                        <ChatDashboard />
                    </ChatProvider>
                </ProtectedRoute>
            } />
        </Routes>
    );
};

function App() {
  return (
    <AuthProvider>
        <Router>
            <AppRoutes />
        </Router>
    </AuthProvider>
  );
}

export default App;
