// src/pages/NotFoundPage.jsx

import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
    return (
        <div className="text-center mt-20">
            <h1 className="text-6xl font-extrabold text-red-600">404</h1>
            <p className="text-2xl font-semibold text-gray-700 mt-4">Page Not Found</p>
            <p className="text-gray-500 mt-2">
                The page you are looking for doesn't exist or has been moved.
            </p>
            <Link to="/" className="mt-6 inline-block bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition">
                Go to Home
            </Link>
        </div>
    );
};

export default NotFoundPage;