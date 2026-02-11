
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, PlusCircle, Briefcase, User, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const BottomNav: React.FC = () => {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  const isWorker = currentUser?.role === 'worker';

  return (
    <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 shadow-lg md:hidden z-50">
      <div className="grid grid-cols-5 h-16">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center ${
              isActive ? 'text-jobzone-primary' : 'text-gray-500'
            }`
          }
          end
        >
          <Home className="h-5 w-5" />
          <span className="text-xs mt-1">Home</span>
        </NavLink>
        
        <NavLink
          to="/search"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center ${
              isActive ? 'text-jobzone-primary' : 'text-gray-500'
            }`
          }
        >
          <Search className="h-5 w-5" />
          <span className="text-xs mt-1">{isWorker ? 'Find Work' : 'Explore'}</span>
        </NavLink>
        
        {/* Only show Post button for posters/admins */}
        {!isWorker ? (
          <NavLink
            to="/post-task"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center ${
                isActive ? 'text-jobzone-primary' : 'text-gray-500'
              }`
            }
          >
            <div className="bg-jobzone-primary rounded-full p-2 -mt-6">
              <PlusCircle className="h-6 w-6 text-white" />
            </div>
            <span className="text-xs mt-1">Post</span>
          </NavLink>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="bg-green-500 rounded-full p-2 -mt-6">
              <Briefcase className="h-6 w-6 text-white" />
            </div>
            <span className="text-xs mt-1 text-gray-500">Work</span>
          </div>
        )}
        
        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center ${
              isActive ? 'text-jobzone-primary' : 'text-gray-500'
            }`
          }
        >
          <Briefcase className="h-5 w-5" />
          <span className="text-xs mt-1">{isWorker ? 'My Work' : 'My Tasks'}</span>
        </NavLink>
        
        {isAdmin ? (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center ${
                isActive ? 'text-jobzone-primary' : 'text-gray-500'
              }`
            }
          >
            <Settings className="h-5 w-5" />
            <span className="text-xs mt-1">Admin</span>
          </NavLink>
        ) : (
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center ${
                isActive ? 'text-jobzone-primary' : 'text-gray-500'
              }`
            }
          >
            <User className="h-5 w-5" />
            <span className="text-xs mt-1">Profile</span>
          </NavLink>
        )}
      </div>
    </nav>
  );
};
