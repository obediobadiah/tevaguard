import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MdSearch, 
  MdNotifications, 
  MdAccountCircle, 
  MdLogout,
  MdOutlineEco
} from 'react-icons/md';

const Topbar = ({ onLogout }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  return (
    <header className="bg-white py-3 px-6 shadow flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center">
        <Link to="/dashboard" className="flex items-center text-primary no-underline">
          <img src="/images/tevaguard-logo.svg" alt="TevaGuard Logo" className="h-8 mr-2" />
          <h1 className="text-xl font-black m-0 text-secondary uppercase leading-tight">TEVAGUARD</h1>
        </Link>
      </div>
      
      <div className="flex items-center">
        <div className="relative mr-6">
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-64 py-2 px-3 rounded border border-border focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button type="button" className="absolute right-3 top-2.5 text-text-light">
            <MdSearch className="text-xl" />
          </button>
        </div>
        
        <div className="flex items-center">
          <div className="relative mr-5">
            <button className="bg-transparent border-0 text-xl text-text-light relative">
              <MdNotifications className="text-2xl" />
              <span className="absolute -top-1 -right-1 bg-error text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                3
              </span>
            </button>
          </div>
          
          <div className="relative">
            <div 
              className="flex items-center cursor-pointer px-3 py-1.5 rounded hover:bg-background"
              onClick={toggleUserMenu}
            >
              <MdAccountCircle className="text-2xl mr-2 text-primary" />
              <span className="font-medium">Demo User</span>
            </div>
            
            {isUserMenuOpen && (
              <div className="absolute right-0 top-12 bg-white shadow rounded p-2 min-w-[150px]">
                <button 
                  onClick={onLogout} 
                  className="w-full text-left py-2 px-3 rounded flex items-center text-text hover:bg-background"
                >
                  <MdLogout className="mr-2 text-secondary" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar; 