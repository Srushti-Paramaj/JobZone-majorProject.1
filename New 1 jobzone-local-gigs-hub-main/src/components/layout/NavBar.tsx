
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';

export const NavBar: React.FC = () => {
  const { currentUser } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
    if (searchOpen) setSearchOpen(false);
  };

  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    if (menuOpen) setMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <div className="bg-jobzone-primary rounded-md p-1.5 mr-2">
                <img 
                  src="/logo-jobzone.png?v=3" 
                  alt="JobZone logo"
                  width={24}
                  height={24}
                  loading="eager"
                  className="h-6 w-6 object-contain"
                  onError={(e) => {
                    console.warn('Logo failed to load, using text fallback');
                    e.currentTarget.style.display = 'none';
                    const textFallback = e.currentTarget.parentElement?.querySelector('.logo-fallback') as HTMLElement;
                    if (textFallback) textFallback.style.display = 'flex';
                  }}
                />
                <div 
                  className="logo-fallback h-6 w-6 bg-white rounded text-xs font-bold text-jobzone-primary flex items-center justify-center hidden"
                  style={{display: 'none'}}
                >
                  JZ
                </div>
              </div>
              <span className="font-bold text-xl text-jobzone-dark">JobZone</span>
            </Link>
          </div>

          {/* Search bar - Only on desktop */}
          <div className="hidden md:block flex-grow max-w-md mx-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for tasks..."
                className="w-full rounded-full border-gray-300 bg-gray-100 py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-jobzone-primary"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </form>
          </div>

          {/* Navigation Items - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <>
                <Link to="/notifications" className="relative">
                  <Bell className="h-6 w-6 text-gray-600 hover:text-jobzone-primary" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
                <Link to="/profile">
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-jobzone-primary text-white flex items-center justify-center">
                      {currentUser.name.charAt(0)}
                    </div>
                    <span className="ml-2 text-sm font-medium">{currentUser.name.split(' ')[0]}</span>
                  </div>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="text-jobzone-primary hover:text-jobzone-secondary">
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="bg-jobzone-primary text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile buttons */}
          <div className="flex md:hidden items-center space-x-3">
            <button onClick={toggleSearch} className="p-1.5">
              <Search className="h-6 w-6 text-gray-600" />
            </button>
            <button onClick={toggleMenu} className="p-1.5">
              {menuOpen ? <X className="h-6 w-6 text-gray-600" /> : <Menu className="h-6 w-6 text-gray-600" />}
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        {searchOpen && (
          <div className="md:hidden py-3 px-2">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for tasks..."
                className="w-full rounded-full border-gray-300 bg-gray-100 py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-jobzone-primary"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-3 space-y-2 px-2 bg-white border-t">
            {currentUser ? (
              <>
                <div className="flex items-center py-2">
                  <div className="h-10 w-10 rounded-full bg-jobzone-primary text-white flex items-center justify-center">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="ml-3">
                    <div className="font-medium">{currentUser.name}</div>
                    <div className="text-xs text-gray-500">{currentUser.email}</div>
                  </div>
                </div>
                <Link to="/profile" className="block py-2 hover:bg-gray-50 px-3 rounded-md">
                  My Profile
                </Link>
                <Link to="/tasks" className="block py-2 hover:bg-gray-50 px-3 rounded-md">
                  My Tasks
                </Link>
                <Link to="/wallet" className="block py-2 hover:bg-gray-50 px-3 rounded-md">
                  Wallet
                </Link>
                <Link to="/notifications" className="block py-2 hover:bg-gray-50 px-3 rounded-md">
                  Notifications
                </Link>
                <Link to="/logout" className="block py-2 hover:bg-gray-50 px-3 text-red-500 rounded-md">
                  Logout
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 hover:bg-gray-50 px-3 rounded-md">
                  Login
                </Link>
                <Link to="/signup" className="block py-2 bg-jobzone-primary text-white px-3 rounded-md">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
