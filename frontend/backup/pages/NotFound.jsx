import React from 'react';
import { Link } from 'react-router-dom';
import { MdOutlineEco, MdArrowBack, MdDashboard } from 'react-icons/md';

const NotFound = () => {
  return (
    <div className="flex justify-center items-center min-h-screen bg-background">
      <div className="text-center p-10 bg-white rounded-md shadow max-w-md">
        <div className="text-6xl mb-5 text-primary">
          <MdOutlineEco />
        </div>
        <h1 className="text-7xl mb-2 text-primary font-bold">404</h1>
        <h2 className="text-2xl mb-4 font-semibold">Page Not Found</h2>
        <p className="text-text-light mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex justify-center gap-4">
          <Link to="/" className="bg-primary text-white py-2 px-5 rounded font-medium hover:bg-primary-dark transition-colors flex items-center">
            <MdArrowBack className="mr-2" />
            Go to Homepage
          </Link>
          <Link to="/dashboard" className="bg-transparent text-primary border border-primary py-2 px-5 rounded font-medium hover:bg-primary/10 transition-colors flex items-center">
            <MdDashboard className="mr-2" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound; 