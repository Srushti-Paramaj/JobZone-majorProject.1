
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { TaskCard } from '../components/tasks/TaskCard';
import { useTask, Task } from '../contexts/TaskContext';
import { Search as SearchIcon, SlidersHorizontal, MapPin } from 'lucide-react';

const Search = () => {
  const location = useLocation();
  const { tasks, searchTasks } = useTask();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [distance, setDistance] = useState('10');
  
  // Categories for filtering
  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'delivery', name: 'Delivery' },
    { id: 'repair', name: 'Repairs' },
    { id: 'vehicle', name: 'Vehicle' },
    { id: 'household', name: 'Household' },
    { id: 'beauty', name: 'Beauty' },
    { id: 'other', name: 'Other' }
  ];
  
  // Check for category and search query in URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');
    const queryParam = params.get('q');
    
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    
    if (queryParam) {
      setSearchQuery(queryParam);
    }
  }, [location.search]);
  
  // Filter tasks
  useEffect(() => {
    let result = tasks.filter(task => task.status === 'open');
    
    // Apply search query
    if (searchQuery.trim()) {
      result = searchTasks(searchQuery);
    }
    
    // Apply category filter
    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter(task => task.category === selectedCategory);
    }
    
    // Apply budget filter
    const min = Number(minBudget);
    const max = Number(maxBudget);
    
    if (!isNaN(min) && min > 0) {
      result = result.filter(task => task.payAmount >= min);
    }
    
    if (!isNaN(max) && max > 0) {
      result = result.filter(task => task.payAmount <= max);
    }
    
    // In a real app, we would filter by distance here using geolocation
    
    setFilteredTasks(result);
  }, [tasks, searchQuery, selectedCategory, minBudget, maxBudget, distance, searchTasks]);
  
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // The tasks will be filtered via the useEffect
  };

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Find Tasks</h1>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-gray-700"
          >
            <SlidersHorizontal className="h-5 w-5 mr-1" />
            Filters
          </button>
        </div>
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for tasks"
              className="w-full rounded-lg border-gray-300 pl-10 focus:ring-jobzone-primary focus:border-jobzone-primary"
            />
            <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          </div>
        </form>
        
        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-md p-5 mb-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className={`px-3 py-2 border rounded-md text-center cursor-pointer ${
                      selectedCategory === category.id
                        ? 'border-jobzone-primary bg-orange-50 text-jobzone-primary'
                        : 'border-gray-200 text-gray-700'
                    }`}
                    onClick={() => setSelectedCategory(category.id === 'all' ? null : category.id)}
                  >
                    {category.name}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Budget Range
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">₹</span>
                    <input
                      type="number"
                      value={minBudget}
                      onChange={(e) => setMinBudget(e.target.value)}
                      placeholder="Min"
                      className="pl-8 block w-full rounded-md border-gray-300 focus:ring-jobzone-primary focus:border-jobzone-primary"
                    />
                  </div>
                </div>
                <div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">₹</span>
                    <input
                      type="number"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                      placeholder="Max"
                      className="pl-8 block w-full rounded-md border-gray-300 focus:ring-jobzone-primary focus:border-jobzone-primary"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Distance (km)
              </label>
              <div className="flex items-center">
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="ml-2 text-gray-700">{distance} km</span>
              </div>
            </div>
          </div>
        )}
        
        {/* Current Location */}
        <div className="flex items-center mb-6">
          <MapPin className="h-5 w-5 text-jobzone-primary mr-2" />
          <span className="text-sm text-gray-600">Showing tasks near Belagavi</span>
        </div>
        
        {/* Task List */}
        {filteredTasks.length > 0 ? (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <SearchIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No tasks found</h3>
            <p className="text-gray-500">
              Try adjusting your search filters or check back later for new tasks
            </p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Search;
