
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Briefcase, CheckCircle, Clock, IndianRupee, ArrowRight } from 'lucide-react';
import { TaskCard } from '@/components/tasks/TaskCard';
import { useTask, Task } from '@/contexts/TaskContext';
import { useAuth } from '@/contexts/AuthContext';

export const PosterDashboard: React.FC = () => {
  const { tasks } = useTask();
  const { currentUser } = useAuth();
  const [myTasks, setMyTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (currentUser) {
      const posterTasks = tasks.filter(task => task.posterId === currentUser.uid);
      setMyTasks(posterTasks);
    }
  }, [tasks, currentUser]);

  const activeTasks = myTasks.filter(t => t.status === 'open' || t.status === 'ongoing');
  const completedTasks = myTasks.filter(t => t.status === 'completed');
  const totalSpent = completedTasks.reduce((sum, t) => sum + t.payAmount, 0);

  return (
    <div className="space-y-8">
      {/* Welcome & Quick Action */}
      <div className="bg-gradient-to-r from-jobzone-primary to-orange-500 text-white rounded-xl p-6">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {currentUser?.name?.split(' ')[0] || 'Poster'}!
        </h1>
        <p className="text-orange-50 mb-4">Need help with something? Post a task and get offers from workers.</p>
        
        <Link
          to="/post-task"
          className="inline-flex items-center bg-white text-jobzone-primary px-6 py-3 rounded-lg font-medium hover:bg-orange-50 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          Post a Task
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{activeTasks.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Clock className="h-5 w-5 text-blue-600" />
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
              <p className="text-sm text-gray-500">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalSpent}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <IndianRupee className="h-5 w-5 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Active Tasks */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">My Active Tasks</h2>
          <Link to="/tasks" className="text-jobzone-primary flex items-center text-sm">
            View All <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </div>

        {activeTasks.length > 0 ? (
          <div className="space-y-4">
            {activeTasks.slice(0, 3).map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No active tasks</h3>
            <p className="text-gray-500 mb-4">Post your first task to get started!</p>
            <Link
              to="/post-task"
              className="inline-flex items-center bg-jobzone-primary text-white px-6 py-2 rounded-lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Post a Task
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
