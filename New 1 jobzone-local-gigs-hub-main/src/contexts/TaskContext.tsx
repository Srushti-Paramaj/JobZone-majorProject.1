
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

export type TaskStatus = 'open' | 'ongoing' | 'completed' | 'cancelled';
export type BidStatus = 'pending' | 'accepted' | 'rejected';

export interface Task {
  id: string;
  posterId: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  address: string;
  payAmount: number;
  deadline: string;
  status: TaskStatus;
  acceptedWorkerId?: string;
  photo?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  lastLocationUpdate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bid {
  id: string;
  taskId: string;
  workerId: string;
  bidAmount: number;
  message?: string;
  status: BidStatus;
  createdAt: string;
  workerName?: string;
  workerRating?: number;
}

interface TaskContextType {
  tasks: Task[];
  isLoading: boolean;
  fetchTasks: () => Promise<void>;
  userTasks: () => Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task | null>;
  getTaskById: (id: string) => Task | undefined;
  updateTaskStatus: (taskId: string, status: TaskStatus, workerId?: string) => Promise<void>;
  searchTasks: (query: string) => Task[];
  bids: Bid[];
  addBid: (bid: { taskId: string; bidAmount: number; message?: string }) => Promise<Bid | null>;
  getTaskBids: (taskId: string) => Promise<Bid[]>;
  acceptBid: (bidId: string, taskId: string) => Promise<void>;
  nearbyTasks: (lat: number, lng: number, radiusKm: number) => Task[];
  updateWorkerLocation: (taskId: string, lat: number, lng: number) => Promise<void>;
  getUserBids: () => Promise<Bid[]>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};

// Function to calculate distance between two coordinates (in kilometers)
const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Map database row to Task interface
const mapDbTaskToTask = (row: any): Task => ({
  id: row.id,
  posterId: row.poster_id,
  title: row.title,
  description: row.description,
  category: row.category,
  latitude: Number(row.latitude),
  longitude: Number(row.longitude),
  address: row.address,
  payAmount: Number(row.pay_amount),
  deadline: row.deadline,
  status: row.status as TaskStatus,
  acceptedWorkerId: row.accepted_worker_id,
  photo: row.photo,
  currentLatitude: row.current_latitude ? Number(row.current_latitude) : undefined,
  currentLongitude: row.current_longitude ? Number(row.current_longitude) : undefined,
  lastLocationUpdate: row.last_location_update,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// Map database row to Bid interface
const mapDbBidToBid = (row: any): Bid => ({
  id: row.id,
  taskId: row.task_id,
  workerId: row.worker_id,
  bidAmount: Number(row.bid_amount),
  message: row.message,
  status: row.status as BidStatus,
  createdAt: row.created_at,
  workerName: row.profiles?.name,
  workerRating: row.profiles?.rating ? Number(row.profiles.rating) : undefined,
});

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { currentUser } = useAuth();

  // Fetch all visible tasks
  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks((data || []).map(mapDbTaskToTask));
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and real-time subscription
  useEffect(() => {
    fetchTasks();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('tasks-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => {
          fetchTasks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTasks]);

  // Get tasks for current user (as poster or accepted worker)
  const userTasks = useCallback(() => {
    if (!currentUser) return [];
    return tasks.filter(
      task => task.posterId === currentUser.uid || task.acceptedWorkerId === currentUser.uid
    );
  }, [tasks, currentUser]);

  // Add a new task
  const addTask = async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task | null> => {
    if (!currentUser) return null;

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          poster_id: currentUser.uid,
          title: task.title,
          description: task.description,
          category: task.category,
          latitude: task.latitude,
          longitude: task.longitude,
          address: task.address,
          pay_amount: task.payAmount,
          deadline: task.deadline,
          status: task.status,
          photo: task.photo,
        })
        .select()
        .single();

      if (error) throw error;
      
      const newTask = mapDbTaskToTask(data);
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    } catch (error) {
      console.error('Error adding task:', error);
      return null;
    }
  };

  // Get task by ID
  const getTaskById = (id: string) => {
    return tasks.find(task => task.id === id);
  };

  // Update task status
  const updateTaskStatus = async (taskId: string, status: TaskStatus, workerId?: string) => {
    try {
      const updateData: any = { status };
      if (workerId) {
        updateData.accepted_worker_id = workerId;
      }

      const { error } = await supabase
        .from('tasks')
        .update(updateData)
        .eq('id', taskId);

      if (error) throw error;

      setTasks(prev =>
        prev.map(task =>
          task.id === taskId
            ? { ...task, status, acceptedWorkerId: workerId || task.acceptedWorkerId }
            : task
        )
      );
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  // Search tasks
  const searchTasks = (query: string) => {
    const lowerQuery = query.toLowerCase();
    return tasks.filter(
      task =>
        task.title.toLowerCase().includes(lowerQuery) ||
        task.description.toLowerCase().includes(lowerQuery) ||
        task.address.toLowerCase().includes(lowerQuery) ||
        task.category.toLowerCase().includes(lowerQuery)
    );
  };

  // Add a bid
  const addBid = async (bid: { taskId: string; bidAmount: number; message?: string }): Promise<Bid | null> => {
    if (!currentUser) return null;

    try {
      const { data, error } = await supabase
        .from('bids')
        .insert({
          task_id: bid.taskId,
          worker_id: currentUser.uid,
          bid_amount: bid.bidAmount,
          message: bid.message,
        })
        .select()
        .single();

      if (error) throw error;

      const newBid = mapDbBidToBid(data);
      setBids(prev => [...prev, newBid]);
      return newBid;
    } catch (error) {
      console.error('Error adding bid:', error);
      return null;
    }
  };

  // Get bids for a task (with worker info)
  const getTaskBids = async (taskId: string): Promise<Bid[]> => {
    try {
      const { data, error } = await supabase
        .from('bids')
        .select(`
          *,
          profiles:worker_id (name, rating)
        `)
        .eq('task_id', taskId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(mapDbBidToBid);
    } catch (error) {
      console.error('Error fetching bids:', error);
      return [];
    }
  };

  // Get current user's bids
  const getUserBids = async (): Promise<Bid[]> => {
    if (!currentUser) return [];

    try {
      const { data, error } = await supabase
        .from('bids')
        .select(`
          *,
          profiles:worker_id (name, rating)
        `)
        .eq('worker_id', currentUser.uid)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(mapDbBidToBid);
    } catch (error) {
      console.error('Error fetching user bids:', error);
      return [];
    }
  };

  // Accept a bid
  const acceptBid = async (bidId: string, taskId: string) => {
    try {
      // Get the bid to find worker ID
      const { data: bidData, error: bidError } = await supabase
        .from('bids')
        .select('worker_id')
        .eq('id', bidId)
        .single();

      if (bidError) throw bidError;

      // Accept this bid
      const { error: acceptError } = await supabase
        .from('bids')
        .update({ status: 'accepted' })
        .eq('id', bidId);

      if (acceptError) throw acceptError;

      // Reject other bids for this task
      const { error: rejectError } = await supabase
        .from('bids')
        .update({ status: 'rejected' })
        .eq('task_id', taskId)
        .neq('id', bidId);

      if (rejectError) throw rejectError;

      // Update task status to ongoing and set accepted worker
      await updateTaskStatus(taskId, 'ongoing', bidData.worker_id);
    } catch (error) {
      console.error('Error accepting bid:', error);
    }
  };

  // Get tasks within a radius of a location
  const nearbyTasks = (lat: number, lng: number, radiusKm: number) => {
    return tasks.filter(task => {
      const distance = calculateDistance(lat, lng, task.latitude, task.longitude);
      return distance <= radiusKm && task.status === 'open';
    });
  };

  // Update worker location for real-time tracking
  const updateWorkerLocation = async (taskId: string, lat: number, lng: number) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          current_latitude: lat,
          current_longitude: lng,
          last_location_update: new Date().toISOString(),
        })
        .eq('id', taskId);

      if (error) throw error;

      setTasks(prev =>
        prev.map(task =>
          task.id === taskId
            ? {
                ...task,
                currentLatitude: lat,
                currentLongitude: lng,
                lastLocationUpdate: new Date().toISOString(),
              }
            : task
        )
      );
    } catch (error) {
      console.error('Error updating worker location:', error);
    }
  };

  const value = {
    tasks,
    isLoading,
    fetchTasks,
    userTasks,
    addTask,
    getTaskById,
    updateTaskStatus,
    searchTasks,
    bids,
    addBid,
    getTaskBids,
    acceptBid,
    nearbyTasks,
    updateWorkerLocation,
    getUserBids,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
