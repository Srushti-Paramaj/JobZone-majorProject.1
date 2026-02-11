
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MapPin, Calendar, IndianRupee, User, Clock, ChevronLeft, 
  MessageSquare, CheckCircle, X, Star
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { MainLayout } from '../components/layout/MainLayout';
import { ChatModal } from '../components/chat/ChatModal';
import { TaskLocationMap } from '../components/map/TaskLocationMap';
import { useTask, Bid } from '../contexts/TaskContext';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';

const TaskDetails = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { getTaskById, addBid, getTaskBids, acceptBid, updateTaskStatus } = useTask();
  const { currentUser } = useAuth();
  const { payForTask } = useWallet();
  
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [showBidForm, setShowBidForm] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatRecipientId, setChatRecipientId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [hasUserBid, setHasUserBid] = useState(false);
  const [isLoadingBids, setIsLoadingBids] = useState(false);
  
  const task = getTaskById(taskId || '');

  // Fetch bids for this task
  useEffect(() => {
    const fetchBids = async () => {
      if (!taskId) return;
      setIsLoadingBids(true);
      try {
        const taskBids = await getTaskBids(taskId);
        setBids(taskBids);
        // Check if current user has already bid
        if (currentUser) {
          const userHasBid = taskBids.some(bid => bid.workerId === currentUser.uid);
          setHasUserBid(userHasBid);
        }
      } catch (err) {
        console.error('Error fetching bids:', err);
      } finally {
        setIsLoadingBids(false);
      }
    };
    fetchBids();
  }, [taskId, getTaskBids, currentUser]);
  
  if (!taskId) {
    return <div>Invalid task ID</div>;
  }
  
  if (!task) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold">Task not found</h2>
            <button 
              className="mt-4 text-jobzone-primary" 
              onClick={() => navigate(-1)}
            >
              &larr; Go Back
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }
  
  const isTaskPoster = currentUser?.uid === task.posterId;
  const isTaskWorker = task.acceptedWorkerId && task.acceptedWorkerId === currentUser?.uid;
  const isOngoingTask = task.status === 'ongoing';
  const isOpenTask = task.status === 'open';
  const isWorker = currentUser?.role === 'worker';
  const isPoster = currentUser?.role === 'poster' || currentUser?.role === 'admin';
  
  // Allow chat for:
  // 1. Ongoing tasks - poster and accepted worker can chat
  // 2. Open tasks - workers who have placed a bid can chat with poster
  const canChat = 
    (isOngoingTask && (isTaskPoster || isTaskWorker)) ||
    (isOpenTask && isWorker && hasUserBid);
  
  const handlePlaceBid = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    if (!isWorker) {
      setError('Only workers can place bids. Please sign up as a worker.');
      return;
    }
    
    const amount = Number(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }
    
    try {
      const newBid = await addBid({
        taskId: task.id,
        bidAmount: amount,
        message: bidMessage || undefined,
      });
      
      if (newBid) {
        setBids(prev => [newBid, ...prev]);
        setHasUserBid(true);
        setShowBidForm(false);
        setBidAmount('');
        setBidMessage('');
        setError(null);
      }
    } catch (err) {
      setError('Failed to place bid. Please try again.');
    }
  };
  
  const handleAcceptBid = async (bidId: string) => {
    if (!isTaskPoster) return;
    await acceptBid(bidId, task.id);
    // Refresh bids after accepting
    const updatedBids = await getTaskBids(task.id);
    setBids(updatedBids);
  };
  
  const handleCompleteTask = async () => {
    if (!isTaskPoster || task.status !== 'ongoing') return;
    
    if (task.acceptedWorkerId) {
      payForTask(task.id, task.acceptedWorkerId, task.payAmount);
    }
    await updateTaskStatus(task.id, 'completed');
  };

  // Open chat with a specific recipient
  const openChatWith = (recipientId: string) => {
    setChatRecipientId(recipientId);
    setIsChatOpen(true);
  };

  // Determine default recipient ID for floating chat button
  const getDefaultChatRecipientId = () => {
    if (isTaskPoster && task.acceptedWorkerId) {
      return task.acceptedWorkerId;
    } else if (isTaskWorker) {
      return task.posterId;
    } else if (isWorker && hasUserBid) {
      return task.posterId;
    }
    return '';
  };
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        {/* Back Button */}
        <button 
          className="flex items-center text-gray-700 mb-4" 
          onClick={() => navigate(-1)}
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Back</span>
        </button>
        
        {/* Task Details Card */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-6">
          {/* Header with Status */}
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
            <div className={`
              px-3 py-1 rounded-full text-sm font-medium 
              ${task.status === 'open' ? 'bg-green-100 text-green-800' : 
                task.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                task.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                'bg-red-100 text-red-800'}
            `}>
              {task.status}
            </div>
          </div>
          
          {/* Task Info */}
          <div className="mb-6">
            <div className="flex items-center text-gray-500 mb-3">
              <MapPin className="h-5 w-5 mr-2" />
              <span>{task.address}</span>
            </div>
            
            <div className="flex items-center text-gray-500 mb-3">
              <Calendar className="h-5 w-5 mr-2" />
              <span>Posted {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</span>
            </div>
            
            <div className="flex items-center text-gray-500">
              <Clock className="h-5 w-5 mr-2" />
              <span>Due by {format(new Date(task.deadline), 'dd MMM yyyy')}</span>
            </div>
          </div>
          
          {/* Price */}
          <div className="flex items-center text-jobzone-primary font-bold text-2xl mb-6">
            <IndianRupee className="h-6 w-6 mr-1" />
            <span>{task.payAmount}</span>
          </div>
          
          {/* Description */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{task.description}</p>
          </div>
          
          {/* Location Map */}
          {task.latitude && task.longitude && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Location</h3>
              <TaskLocationMap
                latitude={task.latitude}
                longitude={task.longitude}
                address={task.address}
                title={task.title}
                className="h-64 w-full rounded-lg"
              />
            </div>
          )}
          
          {/* Worker Actions - Place Bid (only for workers on open tasks) */}
          {isOpenTask && !isTaskPoster && isWorker && (
            <div>
              {!hasUserBid && (
                <button
                  onClick={() => setShowBidForm(true)}
                  className="w-full bg-jobzone-primary text-white py-3 rounded-lg font-medium"
                >
                  Place Bid
                </button>
              )}
              
              {hasUserBid && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                  <p className="text-jobzone-primary">You've already placed a bid on this task</p>
                </div>
              )}
            </div>
          )}

          {/* Message for posters on their own tasks */}
          {isOpenTask && isTaskPoster && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800 mb-4">
              This is your task. Scroll down to see bids from workers.
            </div>
          )}

          {/* Message for posters trying to view as worker */}
          {isOpenTask && isPoster && !isTaskPoster && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800 mb-4">
              You're logged in as a poster. Only workers can place bids on tasks.
            </div>
          )}
          
          {/* Poster Actions - Complete Task */}
          {isTaskPoster && task.status === 'ongoing' && (
            <button
              onClick={handleCompleteTask}
              className="w-full bg-jobzone-primary text-white py-3 rounded-lg font-medium"
            >
              <CheckCircle className="inline-block h-5 w-5 mr-2" />
              Mark as Complete & Pay
            </button>
          )}
        </div>
        
        {/* Bid Form (for workers only) */}
        {showBidForm && isWorker && (
          <div className="bg-white rounded-lg shadow-md p-5 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Place Your Bid</h3>
              <button onClick={() => setShowBidForm(false)} className="text-gray-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="mb-4">
              <label htmlFor="bidAmount" className="block text-sm font-medium text-gray-700">
                Your Bid Amount (₹)
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  id="bidAmount"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="pl-8 block w-full border-gray-300 rounded-md shadow-sm focus:ring-jobzone-primary focus:border-jobzone-primary"
                  placeholder="Enter amount"
                />
              </div>
            </div>
            
            <div className="mb-4">
              <label htmlFor="bidMessage" className="block text-sm font-medium text-gray-700">
                Message (Optional)
              </label>
              <textarea
                id="bidMessage"
                value={bidMessage}
                onChange={(e) => setBidMessage(e.target.value)}
                rows={3}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-jobzone-primary focus:border-jobzone-primary"
                placeholder="Introduce yourself and explain why you're a good fit for this task"
              />
            </div>
            
            <button
              onClick={handlePlaceBid}
              className="w-full bg-jobzone-primary text-white py-2 rounded-lg font-medium"
            >
              Submit Bid
            </button>
          </div>
        )}
        
        {/* Bids Section (Only visible to task poster) */}
        {isTaskPoster && (
          <div className="bg-white rounded-lg shadow-md p-5 mb-6">
            <h3 className="text-lg font-semibold mb-4">
              Bids {!isLoadingBids && `(${bids.length})`}
            </h3>
            
            {isLoadingBids ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-jobzone-primary"></div>
              </div>
            ) : bids.length > 0 ? (
              <div className="space-y-4">
                {bids.map((bid) => (
                  <div key={bid.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-jobzone-primary text-white flex items-center justify-center mr-3">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-medium">{bid.workerName || `Worker`}</div>
                          <div className="flex items-center text-sm text-gray-500">
                            {bid.workerRating && (
                              <>
                                <Star className="h-4 w-4 text-yellow-400 mr-1" />
                                <span>{bid.workerRating}</span>
                                <span className="mx-2">·</span>
                              </>
                            )}
                            {formatDistanceToNow(new Date(bid.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                      <div className="text-lg font-bold text-jobzone-primary">₹{bid.bidAmount}</div>
                    </div>
                    
                    {bid.message && (
                      <div className="text-gray-700 text-sm mt-2 mb-3">{bid.message}</div>
                    )}
                    
                    {isOpenTask && bid.status === 'pending' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => handleAcceptBid(bid.id)}
                          className="bg-jobzone-primary text-white py-2 px-4 rounded-lg text-sm font-medium"
                        >
                          Accept Bid
                        </button>
                        <button
                          onClick={() => openChatWith(bid.workerId)}
                          className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium flex items-center gap-1 hover:bg-gray-200"
                        >
                          <MessageSquare className="h-4 w-4" />
                          Chat
                        </button>
                      </div>
                    )}
                    
                    {bid.status === 'accepted' && (
                      <div className="mt-3 bg-green-100 text-green-800 text-sm py-1 px-3 rounded-full inline-block">
                        Accepted
                      </div>
                    )}
                    
                    {bid.status === 'rejected' && (
                      <div className="mt-3 bg-gray-100 text-gray-800 text-sm py-1 px-3 rounded-full inline-block">
                        Rejected
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No bids yet. Workers will start bidding soon!
              </div>
            )}
          </div>
        )}
        
        {/* Chat Button (if task is ongoing and user is poster or worker) */}
        {canChat && (
          <button 
            onClick={() => openChatWith(getDefaultChatRecipientId())}
            className="fixed bottom-20 right-4 md:right-10 bg-jobzone-primary text-white rounded-full p-3 shadow-lg hover:bg-jobzone-primary/90 transition-colors z-40"
          >
            <MessageSquare className="h-6 w-6" />
          </button>
        )}

        {/* Chat Modal */}
        <ChatModal
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          taskId={taskId}
          recipientId={chatRecipientId}
        />
      </div>
    </MainLayout>
  );
};

export default TaskDetails;
