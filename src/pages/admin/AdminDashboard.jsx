
import React from 'react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="px-4 py-6 sm:px-0">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Product Management Card */}
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Product Management</h3>
                            <div className="mt-2 max-w-xl text-sm text-gray-500">
                                <p>Create, edit, and delete products. Manage inventory.</p>
                            </div>
                            <div className="mt-5">
                                <Link
                                    to="/admin/products"
                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 sm:text-sm"
                                >
                                    Manage Products
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Order Management Card */}
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Order Management</h3>
                            <div className="mt-2 max-w-xl text-sm text-gray-500">
                                <p>View and update order status. Process customer orders.</p>
                            </div>
                            <div className="mt-5">
                                <Link
                                    to="/admin/orders"
                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 sm:text-sm"
                                >
                                    Manage Orders
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* User Management Card */}
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">User Management</h3>
                            <div className="mt-2 max-w-xl text-sm text-gray-500">
                                <p>View registered users and manage their roles.</p>
                            </div>
                            <div className="mt-5">
                                <Link
                                    to="/admin/users"
                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 sm:text-sm"
                                >
                                    Manage Users
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Blog Management Card */}
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Blog Management</h3>
                            <div className="mt-2 max-w-xl text-sm text-gray-500">
                                <p>Create, edit, and publish blog posts.</p>
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                                <Link
                                    to="/admin/blogs"
                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 sm:text-sm"
                                >
                                    Manage Blogs
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
