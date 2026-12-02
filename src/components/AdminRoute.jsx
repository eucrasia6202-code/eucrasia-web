
import React, { lazy, Suspense } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLogin = lazy(() => import('../pages/admin/AdminLogin'));

const AdminRoute = ({ children }) => {
    const { user, isAdmin, loading } = useAuth();
    const location = useLocation();

    if (loading && !(user && isAdmin)) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    if (!user) {
        return (
            <Suspense fallback={<div className="flex justify-center items-center h-screen bg-[#0d1117] text-white">Authenticating...</div>}>
                <AdminLogin />
            </Suspense>
        );
    }

    if (!isAdmin) {
        return (
            <div className="flex flex-col items-center justify-center h-screen">
                <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
                <p className="text-gray-600">You do not have permission to view this page.</p>
                <button
                    onClick={() => window.location.href = '/'}
                    className="mt-4 px-4 py-2 bg-amber-600 text-white rounded hover:bg-amber-700"
                >
                    Return Home
                </button>
            </div>
        );
    }

    return children;
};

export default AdminRoute;
