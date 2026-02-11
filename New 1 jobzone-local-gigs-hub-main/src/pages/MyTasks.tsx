
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { TaskCard } from '../components/tasks/TaskCard';
import { useTask, Task, Bid } from '../contexts/TaskContext';
import { useAuth } from '../contexts/AuthContext';
import { Briefcase, CheckCircle, Clock, Search, IndianRupee } from 'lucide-react';

const MyTasks = () => {
  const { currentUser } = useAuth();
  const { tasks, getUserBids } = useTask();
  const [activeTab, setActiveTab] = useState('posted');
  const [userBids, setUserBids] = useState<Bid[]>([]);
  const [isLoadingBids, setIsLoadingBids] = useState(false);

  const isWorker = currentUser?.role === 'worker';
  const isPoster = currentUser?.role === 'poster' || currentUser?.role === 'admin';

  // Fetch user's bids if they're a worker
  useEffect(() => {
    const fetchBids = async () => {
      if (currentUser && isWorker) {
        setIsLoadingBids(true);
        try {
          const bids = await getUserBids();
          setUserBids(bids);
        } catch (err) {
          console.error('Error fetching bids:', err);
        } finally {
          setIsLoadingBids(false);
        }
      }
    };
    fetchBids();
  }, [currentUser, isWorker, getUserBids]);
  
  if (!currentUser) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-12 text-center">
          <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-700">Please log in to see your tasks</h2>
          <Link
            to="/login"
            className="mt-4 inline-block bg-jobzone-primary text-white px-6 py-2 rounded-lg"
          >
            Log In
          </Link>
        </div>
      </MainLayout>
    );
  }

  // Filter tasks based on user role
  const postedTasks = tasks.filter(task => task.posterId === currentUser.uid);
  const acceptedTasks = tasks.filter(task => task.acceptedWorkerId === currentUser.uid);

  // Get task from bid
  const getTaskFromBid = (bid: Bid): Task | undefined => {
    return tasks.find(t => t.id === bid.taskId);
  };

  // Render for Poster
  if (isPoster) {
    const activeTasks = postedTasks.filter(t => t.status === 'open' || t.status === 'ongoing');
    const completedTasks = postedTasks.filter(t => t.status === 'completed');
    const cancelledTasks = postedTasks.filter(t => t.status === 'cancelled');

    const visibleTasks = activeTab === 'active' ? activeTasks : 
                         activeTab === 'completed' ? completedTasks : cancelledTasks;

    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold mb-6">My Tasks</h1>
          
          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              className={`pb-4 px-1 mr-8 ${
                activeTab === 'active'
                  ? 'border-b-2 border-jobzone-primary text-jobzone-primary font-medium'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('active')}
            >
              Active ({activeTasks.length})
            </button>
            <button
              className={`pb-4 px-1 mr-8 ${
                activeTab === 'completed'
                  ? 'border-b-2 border-jobzone-primary text-jobzone-primary font-medium'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('completed')}
            >
              Completed ({completedTasks.length})
            </button>
            <button
              className={`pb-4 px-1 ${
                activeTab === 'cancelled'
                  ? 'border-b-2 border-jobzone-primary text-jobzone-primary font-medium'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('cancelled')}
            >
              Cancelled ({cancelledTasks.length})
            </button>
          </div>
          
          {/* Task List */}
          {visibleTasks.length > 0 ? (
            <div className="space-y-4">
              {visibleTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                {activeTab === 'active' ? "No active tasks" : 
                 activeTab === 'completed' ? "No completed tasks yet" : "No cancelled tasks"}
              </h3>
              {activeTab === 'active' && (
                <>
                  <p className="text-gray-500 mb-6">Post your first task to get started!</p>
                  <Link
                    to="/post-task"
                    className="bg-jobzone-primary text-white px-6 py-2 rounded-lg inline-block"
                  >
                    Post a Task
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </MainLayout>
    );
  }

  // Render for Worker
  const pendingBids = userBids.filter(b => b.status === 'pending');
  const acceptedBids = userBids.filter(b => b.status === 'accepted');
  const ongoingTasks = acceptedTasks.filter(t => t.status === 'ongoing');
  const completedWork = acceptedTasks.filter(t => t.status === 'completed');

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">My Work</h1>
        
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
          <button
            className={`pb-4 px-1 mr-6 whitespace-nowrap ${
              activeTab === 'bids'
                ? 'border-b-2 border-jobzone-primary text-jobzone-primary font-medium'
                : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('bids')}
          >
            My Bids ({pendingBids.length})
          </button>
          <button
            className={`pb-4 px-1 mr-6 whitespace-nowrap ${
              activeTab === 'ongoing'
                ? 'border-b-2 border-jobzone-primary text-jobzone-primary font-medium'
                : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('ongoing')}
          >
            Ongoing ({ongoingTasks.length})
          </button>
          <button
            className={`pb-4 px-1 whitespace-nowrap ${
              activeTab === 'completed'
                ? 'border-b-2 border-jobzone-primary text-jobzone-primary font-medium'
                : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('completed')}
          >
            Completed ({completedWork.length})
          </button>
        </div>
        
        {/* Content based on tab */}
        {activeTab === 'bids' && (
          <>
            {isLoadingBids ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-jobzone-primary"></div>
              </div>
            ) : pendingBids.length > 0 ? (
              <div className="space-y-4">
                {pendingBids.map((bid) => {
                  const task = getTaskFromBid(bid);
                  if (!task) return null;
                  return (
                    <div key={bid.id} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Link to={`/task/${task.id}`} className="font-semibold text-gray-900 hover:text-jobzone-primary">
                          {task.title}
                        </Link>
                        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                          Pending
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">{task.address}</span>
                        <div className="flex items-center text-jobzone-primary font-semibold">
                          <IndianRupee className="h-4 w-4" />
                          <span>Your bid: ₹{bid.bidAmount}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">No pending bids</h3>
                <p className="text-gray-500 mb-6">Browse tasks and start bidding!</p>
                <Link
                  to="/search"
                  className="bg-jobzone-primary text-white px-6 py-2 rounded-lg inline-block"
                >
                  Find Tasks
                </Link>
              </div>
            )}
          </>
        )}

        {activeTab === 'ongoing' && (
          <>
            {ongoingTasks.length > 0 ? (
              <div className="space-y-4">
                {ongoingTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">No ongoing work</h3>
                <p className="text-gray-500 mb-6">Once your bids are accepted, tasks will appear here!</p>
                <Link
                  to="/search"
                  className="bg-jobzone-primary text-white px-6 py-2 rounded-lg inline-block"
                >
                  Browse Tasks
                </Link>
              </div>
            )}
          </>
        )}

        {activeTab === 'completed' && (
          <>
            {completedWork.length > 0 ? (
              <div className="space-y-4">
                {completedWork.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">No completed work yet</h3>
                <p className="text-gray-500">Complete your first task to see it here!</p>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default MyTasks;
