
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, CheckCircle, IndianRupee, ArrowRight, MapPin } from 'lucide-react';
import { TaskCard } from '@/components/tasks/TaskCard';
import { useTask, Task, Bid } from '@/contexts/TaskContext';
import { useAuth } from '@/contexts/AuthContext';

export const WorkerDashboard: React.FC = () => {
  const { tasks, getUserBids } = useTask();
  const { currentUser } = useAuth();
  const [userBids, setUserBids] = useState<Bid[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    // Fetch user's bids
    const fetchBids = async () => {
      const bids = await getUserBids();
      setUserBids(bids);
    };
    fetchBids();

    // Get location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          // Default to Belagavi
          setLocation({ lat: 15.8497, lng: 74.4977 });
        }
      );
    }
  }, [getUserBids]);

  // Get accepted tasks where current user is the worker
  const acceptedTasks = tasks.filter(
    task => task.acceptedWorkerId === currentUser?.uid && task.status === 'ongoing'
  );

  const completedTasks = tasks.filter(
    task => task.acceptedWorkerId === currentUser?.uid && task.status === 'completed'
  );

  const pendingBids = userBids.filter(b => b.status === 'pending');
  const totalEarned = completedTasks.reduce((sum, t) => sum + t.payAmount, 0);

  // Get nearby open tasks
  const nearbyOpenTasks = tasks
    .filter(t => t.status === 'open' && t.posterId !== currentUser?.uid)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome & Quick Action */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl p-6">
        <h1 className="text-2xl font-bold mb-2">
          Ready to work, {currentUser?.name?.split(' ')[0] || 'Worker'}?
        </h1>
        <p className="text-green-50 mb-4">Find tasks near you and start earning today!</p>

        <Link
          to="/search"
          className="inline-flex items-center bg-white text-green-600 px-6 py-3 rounded-lg font-medium hover:bg-green-50 transition-colors"
        >
          <Search className="h-5 w-5 mr-2" />
          Browse Tasks
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Bids</p>
              <p className="text-2xl font-bold text-gray-900">{pendingBids.length}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <Briefcase className="h-5 w-5 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{completedTasks.length}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Earned</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalEarned}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <IndianRupee className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Active Work */}
      {acceptedTasks.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Your Active Work</h2>
            <Link to="/tasks" className="text-jobzone-primary flex items-center text-sm">
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          <div className="space-y-4">
            {acceptedTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}

      {/* Available Tasks Near You */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center">
            <h2 className="text-xl font-bold text-gray-800">Tasks Near You</h2>
            <MapPin className="h-4 w-4 text-gray-400 ml-2" />
          </div>
          <Link to="/search" className="text-jobzone-primary flex items-center text-sm">
            View All <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </div>

        {nearbyOpenTasks.length > 0 ? (
          <div className="space-y-4">
            {nearbyOpenTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <Search className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No tasks nearby</h3>
            <p className="text-gray-500 mb-4">Check back later for new opportunities!</p>
            <Link
              to="/search"
              className="inline-flex items-center bg-jobzone-primary text-white px-6 py-2 rounded-lg"
            >
              <Search className="h-5 w-5 mr-2" />
              Browse All Tasks
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
