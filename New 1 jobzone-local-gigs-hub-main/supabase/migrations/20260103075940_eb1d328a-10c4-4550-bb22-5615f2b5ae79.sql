-- Create task_status enum
CREATE TYPE public.task_status AS ENUM ('open', 'ongoing', 'completed', 'cancelled');

-- Create bid_status enum
CREATE TYPE public.bid_status AS ENUM ('pending', 'accepted', 'rejected');

-- Create tasks table
CREATE TABLE public.tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  poster_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  address TEXT NOT NULL,
  pay_amount NUMERIC NOT NULL,
  deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  status public.task_status NOT NULL DEFAULT 'open',
  accepted_worker_id UUID REFERENCES public.profiles(id),
  photo TEXT,
  current_latitude NUMERIC,
  current_longitude NUMERIC,
  last_location_update TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bids table
CREATE TABLE public.bids (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  bid_amount NUMERIC NOT NULL,
  message TEXT,
  status public.bid_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(task_id, worker_id) -- Prevent duplicate bids
);

-- Enable RLS on tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Enable RLS on bids
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;

-- Tasks RLS Policies

-- Everyone can view open tasks
CREATE POLICY "Anyone can view open tasks"
ON public.tasks
FOR SELECT
USING (status = 'open');

-- Users can view their own tasks (as poster)
CREATE POLICY "Posters can view their tasks"
ON public.tasks
FOR SELECT
USING (auth.uid() = poster_id);

-- Accepted workers can view the task they're assigned to
CREATE POLICY "Workers can view their accepted tasks"
ON public.tasks
FOR SELECT
USING (auth.uid() = accepted_worker_id);

-- Posters can create tasks
CREATE POLICY "Posters can create tasks"
ON public.tasks
FOR INSERT
WITH CHECK (auth.uid() = poster_id AND public.has_role(auth.uid(), 'poster'));

-- Posters can update their own tasks
CREATE POLICY "Posters can update their tasks"
ON public.tasks
FOR UPDATE
USING (auth.uid() = poster_id);

-- Workers can update tasks they're assigned to (for location tracking)
CREATE POLICY "Workers can update accepted tasks"
ON public.tasks
FOR UPDATE
USING (auth.uid() = accepted_worker_id);

-- Bids RLS Policies

-- Posters can view bids on their tasks
CREATE POLICY "Posters can view bids on their tasks"
ON public.bids
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.tasks 
  WHERE tasks.id = bids.task_id 
  AND tasks.poster_id = auth.uid()
));

-- Workers can view their own bids
CREATE POLICY "Workers can view their own bids"
ON public.bids
FOR SELECT
USING (auth.uid() = worker_id);

-- Workers can create bids (only workers, not posters of the task)
CREATE POLICY "Workers can place bids"
ON public.bids
FOR INSERT
WITH CHECK (
  auth.uid() = worker_id 
  AND public.has_role(auth.uid(), 'worker')
  AND NOT EXISTS (
    SELECT 1 FROM public.tasks 
    WHERE tasks.id = task_id 
    AND tasks.poster_id = auth.uid()
  )
);

-- Posters can update bid status on their tasks
CREATE POLICY "Posters can update bids on their tasks"
ON public.bids
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.tasks 
  WHERE tasks.id = bids.task_id 
  AND tasks.poster_id = auth.uid()
));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates on tasks
CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON public.tasks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for tasks and bids
ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bids;