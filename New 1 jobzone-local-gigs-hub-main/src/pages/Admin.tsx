
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { useAuth } from '../contexts/AuthContext';
import { useTask, Task } from '../contexts/TaskContext';
import { User, UserRole } from '../types';
import { ShieldCheck, ChevronDown, ChevronUp, Users, Briefcase, Mail } from 'lucide-react';

const Admin = () => {
  const { currentUser, login, signup } = useAuth();
  const { tasks } = useTask();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'users' | 'tasks' | 'messages'>('users');
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      if (authMode === 'login') {
        const { error } = await login(email, phone);
        if (error) throw error;
      } else {
        const { error } = await signup(name, email, phone, phone, 'Belagavi', 'admin');
        if (error) throw error;
      }
      navigate('/admin');
    } catch (err) {
      setError('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Mock data
  const mockUsers: User[] = [
    {
      uid: '1',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '9876543210',
      city: 'Belagavi',
      role: 'poster',
      rating: 4.2,
      walletBalance: 500,
      createdAt: new Date().toISOString()
    },
    {
      uid: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '9876543211',
      city: 'Belagavi',
      role: 'worker',
      rating: 4.8,
      walletBalance: 1200,
      createdAt: new Date().toISOString()
    },
    {
      uid: '3',
      name: 'Admin User',
      email: 'admin@example.com',
      phone: '9876543212',
      city: 'Belagavi',
      role: 'admin',
      rating: 5.0,
      walletBalance: 2000,
      createdAt: new Date().toISOString()
    }
  ];
  
  // If not admin, show login form or redirect
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-jobzone-primary text-white px-6 py-4">
              <div className="flex items-center justify-center">
                <ShieldCheck className="h-8 w-8 mr-2" />
                <h2 className="text-xl font-bold">Admin Access</h2>
              </div>
            </div>
            
            <div className="p-6">
              {!showAuthForm ? (
                <>
                  <p className="text-gray-700 mb-4">This area is restricted to administrators only.</p>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setShowAuthForm(true);
                        setAuthMode('login');
                      }}
                      className="w-full bg-jobzone-primary text-white py-2 px-4 rounded hover:bg-orange-600 transition-colors"
                    >
                      Admin Login
                    </button>
                    <button
                      onClick={() => {
                        setShowAuthForm(true);
                        setAuthMode('signup');
                      }}
                      className="w-full bg-jobzone-primary text-white py-2 px-4 rounded hover:bg-orange-600 transition-colors"
                    >
                      Create Admin Account
                    </button>
                  </div>
                  <button
                    onClick={() => navigate('/')}
                    className="w-full mt-3 border border-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-50 transition-colors"
                  >
                    Go Back
                  </button>
                </>
              ) : (
                <>
                  <div className="flex justify-center mb-4">
                    <div className="bg-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => setAuthMode('login')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          authMode === 'login' 
                            ? 'bg-white text-jobzone-primary shadow' 
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Login
                      </button>
                       <button
                         onClick={() => setAuthMode('signup')}
                         className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                           authMode === 'signup' 
                             ? 'bg-white text-jobzone-primary shadow' 
                             : 'text-gray-500 hover:text-gray-700'
                         }`}
                       >
                         Signup
                       </button>
                    </div>
                  </div>
                  
                  {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                      {error}
                    </div>
                  )}
                  
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    {authMode === 'signup' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-4 py-2 border rounded focus:ring focus:ring-jobzone-primary focus:outline-none"
                          required
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2 border rounded focus:ring focus:ring-jobzone-primary focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-2 border rounded focus:ring focus:ring-jobzone-primary focus:outline-none"
                        required
                      />
                    </div>
                    <div className="flex flex-col space-y-2">
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-jobzone-primary hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2 px-4 rounded transition-colors"
                      >
                        {isLoading 
                          ? 'Processing...' 
                          : (authMode === 'login' ? 'Login as Admin' : 'Create Admin Account')
                        }
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAuthForm(false)}
                        className="border border-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center mb-6">
          <ShieldCheck className="h-6 w-6 text-jobzone-primary mr-2" />
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </div>
        
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button
              className={`py-3 px-4 ${activeTab === 'users' ? 'border-b-2 border-jobzone-primary text-jobzone-primary' : 'text-gray-500'}`}
              onClick={() => setActiveTab('users')}
            >
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-2" />
                <span>Users</span>
              </div>
            </button>
            <button
              className={`py-3 px-4 ${activeTab === 'tasks' ? 'border-b-2 border-jobzone-primary text-jobzone-primary' : 'text-gray-500'}`}
              onClick={() => setActiveTab('tasks')}
            >
              <div className="flex items-center">
                <Briefcase className="h-4 w-4 mr-2" />
                <span>Tasks</span>
              </div>
            </button>
            <button
              className={`py-3 px-4 ${activeTab === 'messages' ? 'border-b-2 border-jobzone-primary text-jobzone-primary' : 'text-gray-500'}`}
              onClick={() => setActiveTab('messages')}
            >
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2" />
                <span>Messages</span>
              </div>
            </button>
          </div>
          
          <div className="p-4">
            {activeTab === 'users' && (
              <div>
                <h2 className="text-lg font-medium mb-4">Manage Users</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {mockUsers.map(user => (
                        <tr key={user.uid}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                              <div className="text-sm text-gray-500 ml-2">{user.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                              user.role === 'worker' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.city}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button className="text-orange-500 hover:text-orange-700 mr-2">Edit</button>
                            <button className="text-red-500 hover:text-red-700">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {activeTab === 'tasks' && (
              <div>
                <h2 className="text-lg font-medium mb-4">Manage Tasks</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {tasks.map(task => (
                        <tr key={task.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{task.title}</div>
                            <div className="text-sm text-gray-500">{task.address}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.category}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              task.status === 'open' ? 'bg-green-100 text-green-800' :
                              task.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                              task.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {task.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button 
                              className="text-orange-500 hover:text-orange-700 mr-2"
                              onClick={() => navigate(`/task/${task.id}`)}
                            >
                              View
                            </button>
                            <button className="text-red-500 hover:text-red-700">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {activeTab === 'messages' && (
              <div>
                <h2 className="text-lg font-medium mb-4">System Messages</h2>
                <p className="text-gray-500">No messages to display.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Admin;
