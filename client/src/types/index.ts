export type Role = 'user' | 'admin';
export type User = { id: string; name: string; email: string; role: Role };
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';
export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
  ownerName?: string;
  createdAt: string;
  updatedAt: string;
};
export type PaginatedTasks = {
  tasks: Task[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
