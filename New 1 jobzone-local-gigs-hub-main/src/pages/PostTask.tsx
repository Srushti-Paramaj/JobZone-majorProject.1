
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { LocationPicker } from '../components/map/LocationPicker';
import { TaskImageUpload } from '../components/shared/ImageUpload';
import { useAuth } from '../contexts/AuthContext';
import { useTask, TaskStatus } from '../contexts/TaskContext';
import { Calendar, IndianRupee } from 'lucide-react';

const categories = [
  { id: 'delivery', name: 'Delivery' },
  { id: 'repair', name: 'Repairs' },
  { id: 'vehicle', name: 'Vehicle' },
  { id: 'household', name: 'Household' },
  { id: 'beauty', name: 'Beauty' },
  { id: 'other', name: 'Other' }
];

const PostTask = () => {
  const { currentUser } = useAuth();
  const { addTask } = useTask();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('other');
  const [customCategory, setCustomCategory] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Detect user's location
  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setAddress('Belagavi, Karnataka');
        },
        (error) => {
          console.error("Error getting location:", error);
          setError("Could not detect your location. Please enter address manually.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };
  
  // Set default deadline to tomorrow
  React.useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDeadline(tomorrow.toISOString().split('T')[0]);
  }, []);
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    
    if (!currentUser) {
      navigate('/login');
      return;
    }

    // Check if user is a poster
    if (currentUser.role === 'worker') {
      setError('Only posters can create tasks. Please sign up as a poster.');
      return;
    }
    
    // Validation
    if (!title || !description || !address || !payAmount || !deadline || !category) {
      setError('Please fill in all required fields');
      return;
    }
    
    if (category === 'other' && !customCategory.trim()) {
      setError('Please enter a custom category');
      return;
    }

    // Set default coordinates if not provided
    const taskLatitude = latitude || 15.8497;
    const taskLongitude = longitude || 74.4977;
    
    const amount = Number(payAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const newTask = await addTask({
        posterId: currentUser.uid,
        title,
        description,
        latitude: taskLatitude,
        longitude: taskLongitude,
        address,
        payAmount: amount,
        status: 'open' as TaskStatus,
        deadline: new Date(deadline).toISOString(),
        category: category === 'other' ? customCategory.trim() : category,
        photo: photoUrl
      });
      
      if (newTask) {
        navigate('/tasks');
      } else {
        setError('Failed to create task. Please try again.');
      }
    } catch (error) {
      console.error("Error posting task:", error);
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect workers to browse tasks
  if (currentUser?.role === 'worker') {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Workers cannot post tasks</h2>
          <p className="text-gray-500 mb-6">As a worker, you can browse and bid on available tasks.</p>
          <a
            href="/search"
            className="bg-jobzone-primary text-white px-6 py-2 rounded-lg inline-block"
          >
            Browse Tasks
          </a>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Post a Task</h1>
        
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          {/* Task Title */}
          <div className="mb-6">
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Task Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
              placeholder="e.g., Car Wash Needed"
              required
            />
          </div>
          
          {/* Task Description */}
          <div className="mb-6">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
              placeholder="Describe what you need done. Be as specific as possible."
              required
            />
          </div>
          
          {/* Category */}
          <div className="mb-6">
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
              required
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            
            {/* Custom Category Input */}
            {category === 'other' && (
              <div className="mt-3">
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
                  placeholder="Enter custom category"
                  required
                />
              </div>
            )}
          </div>
          
          {/* Location */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Task Location
            </label>
            
            {/* Address Input */}
            <div className="mb-4">
              <input
                type="text"
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border-gray-300 focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
                placeholder="Enter the address where the task needs to be done"
                required
              />
            </div>
            
            {/* Location Picker Map */}
            <LocationPicker
              latitude={latitude}
              longitude={longitude}
              onLocationSelect={(lat, lng, detectedAddress) => {
                setLatitude(lat);
                setLongitude(lng);
                if (detectedAddress) {
                  setAddress(detectedAddress);
                }
              }}
            />
          </div>
          
          {/* Budget */}
          <div className="mb-6">
            <label htmlFor="payAmount" className="block text-sm font-medium text-gray-700">
              Budget (₹)
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IndianRupee className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                id="payAmount"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="block w-full pl-10 rounded-md border-gray-300 focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
                placeholder="Enter amount"
                min="1"
                required
              />
            </div>
          </div>
          
          {/* Deadline */}
          <div className="mb-6">
            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">
              Deadline
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                id="deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="block w-full pl-10 rounded-md border-gray-300 focus:border-jobzone-primary focus:ring focus:ring-jobzone-primary focus:ring-opacity-50"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>
          
          {/* Photo Upload (Optional) */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo (Optional)
            </label>
            {currentUser && (
              <TaskImageUpload
                userId={currentUser.uid}
                onImageUploaded={(url) => setPhotoUrl(url)}
                currentImageUrl={photoUrl}
              />
            )}
          </div>
          
          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-jobzone-primary hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-jobzone-primary disabled:opacity-50"
            >
              {isLoading ? 'Posting...' : 'Post Task'}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
};

export default PostTask;
