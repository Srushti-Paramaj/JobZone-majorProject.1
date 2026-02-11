
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, IndianRupee } from 'lucide-react';
import { Task } from '@/contexts/TaskContext';
import { formatDistanceToNow } from 'date-fns';

interface TaskCardProps {
  task: Task;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  // Calculate time ago
  const timeAgo = formatDistanceToNow(new Date(task.createdAt), { addSuffix: true });
  
  // Determine status badge color
  const statusColor = () => {
    switch (task.status) {
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'ongoing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Link to={`/task/${task.id}`}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 mb-4 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
          <div className={`${statusColor()} text-xs px-2 py-1 rounded-full`}>
            {task.status}
          </div>
        </div>
        
        <div className="mt-1 text-sm text-gray-600 line-clamp-2">
          {task.description}
        </div>
        
        <div className="mt-3 flex items-center text-sm text-gray-500">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="line-clamp-1">{task.address}</span>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
          <div className="flex items-center text-jobzone-primary font-semibold">
            <IndianRupee className="h-4 w-4 mr-0.5" />
            <span>{task.payAmount}</span>
          </div>
          
          <div className="flex items-center text-xs text-gray-500">
            <Calendar className="h-4 w-4 mr-1" />
            <span>{timeAgo}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
