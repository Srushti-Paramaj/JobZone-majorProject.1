
import React, { useState, useEffect } from 'react';
import { MainLayout } from '../components/layout/MainLayout';
import { PosterDashboard } from '../components/dashboard/PosterDashboard';
import { WorkerDashboard } from '../components/dashboard/WorkerDashboard';
import { TaskCard } from '../components/tasks/TaskCard';
import { useTask } from '../contexts/TaskContext';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { MapPin, ArrowRight, Briefcase, Wrench, Car, Package, Home as HomeIcon, Scissors, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index = () => {
  const { tasks, isLoading } = useTask();
  const { currentUser } = useAuth();
  const { balance } = useWallet();
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationName, setLocationName] = useState('Detecting location...');

  // Categories for quick navigation
  const categories = [
    { id: 'delivery', name: 'Delivery', icon: <Package className="h-6 w-6" /> },
    { id: 'repair', name: 'Repairs', icon: <Wrench className="h-6 w-6" /> },
    { id: 'vehicle', name: 'Vehicle', icon: <Car className="h-6 w-6" /> },
    { id: 'household', name: 'Household', icon: <HomeIcon className="h-6 w-6" /> },
    { id: 'beauty', name: 'Beauty', icon: <Scissors className="h-6 w-6" /> },
    { id: 'other', name: 'Other', icon: <Briefcase className="h-6 w-6" /> },
  ];

  // Open tasks for guests
  const openTasks = tasks.filter(task => task.status === 'open').slice(0, 5);
  
  // Recent tasks
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationName('Belagavi');
        },
        () => {
          setLocationName('Location access denied');
        }
      );
    } else {
      setLocationName('Geolocation not supported');
    }
  }, []);

  // Show role-based dashboard for logged in users
  if (currentUser) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-6">
          {/* Location Bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <MapPin className="h-5 w-5 text-jobzone-primary mr-2" />
              <span className="text-gray-800 font-medium">{locationName}</span>
            </div>
            
            <Link to="/wallet" className="flex items-center text-jobzone-secondary bg-orange-50 px-3 py-1 rounded-full">
              <Wallet className="h-4 w-4 mr-1 text-jobzone-primary" />
              <span className="text-sm font-medium">₹{currentUser.walletBalance}</span>
            </Link>
          </div>

          {/* Role-based Dashboard */}
          {currentUser.role === 'worker' ? (
            <WorkerDashboard />
          ) : (
            <PosterDashboard />
          )}
        </div>
      </MainLayout>
    );
  }

  // Guest homepage
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        {/* Location Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <MapPin className="h-5 w-5 text-jobzone-primary mr-2" />
            <span className="text-gray-800 font-medium">{locationName}</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="bg-gradient-to-r from-jobzone-primary to-orange-500 text-white rounded-xl p-6 mb-8">
          <h1 className="text-2xl font-bold mb-2">Find local help, fast!</h1>
          <p className="text-orange-50 mb-4">Post a task or find gigs near you.</p>
          
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to="/signup" className="bg-white text-jobzone-primary px-4 py-2 rounded-lg font-medium">
              Get Started
            </Link>
            <Link to="/search" className="border border-white text-white px-4 py-2 rounded-lg font-medium">
              Browse Tasks
            </Link>
            <Link to="/login" className="text-white underline px-4 py-2">
              Already have an account?
            </Link>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Categories</h2>
          </div>
          
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {categories.map((category) => (
              <Link 
                key={category.id}
                to={`/search?category=${category.id}`} 
                className="bg-white rounded-lg p-3 flex flex-col items-center justify-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="text-jobzone-primary mb-2">
                  {category.icon}
                </div>
                <span className="text-sm text-gray-700">{category.name}</span>
              </Link>
            ))}
          </div>
        </div>
        
        {/* Available Tasks */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Available Tasks</h2>
            <Link to="/search" className="text-jobzone-primary flex items-center text-sm">
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-jobzone-primary"></div>
            </div>
          ) : openTasks.length > 0 ? (
            <div className="space-y-4">
              {openTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <p className="text-gray-600">No tasks available right now.</p>
              <Link to="/signup" className="mt-3 inline-block px-4 py-2 bg-jobzone-primary text-white rounded-md">
                Sign Up to Post
              </Link>
            </div>
          )}
        </div>
        
        {/* How it Works */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">How JobZone Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
              <div className="bg-orange-100 text-jobzone-primary w-10 h-10 rounded-full flex items-center justify-center mb-3">
                1
              </div>
              <h3 className="font-bold mb-2">Post a Task</h3>
              <p className="text-gray-600 text-sm">
                Describe what you need done, when and how much you'll pay.
              </p>
            </div>
            
            <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
              <div className="bg-orange-100 text-jobzone-primary w-10 h-10 rounded-full flex items-center justify-center mb-3">
                2
              </div>
              <h3 className="font-bold mb-2">Get Offers</h3>
              <p className="text-gray-600 text-sm">
                Workers make offers or accept your posted price.
              </p>
            </div>
            
            <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
              <div className="bg-orange-100 text-jobzone-primary w-10 h-10 rounded-full flex items-center justify-center mb-3">
                3
              </div>
              <h3 className="font-bold mb-2">Get it Done</h3>
              <p className="text-gray-600 text-sm">
                Choose a worker, get your task done, and release secure payment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Index;
