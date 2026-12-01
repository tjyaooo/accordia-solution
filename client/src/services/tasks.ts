import { api } from './api';
import type { PaginatedTasks, Task, TaskPriority, TaskStatus } from '../types';
export type TaskInput = {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
};
export async function getTasks(status?: string, admin = false): Promise<PaginatedTasks> {
  const { data } = await api.get<{ data: PaginatedTasks }>(admin ? '/admin/tasks' : '/tasks', {
    params: { status: status || undefined },
  });
  return data.data;
}
export async function getTask(id: string): Promise<Task> {
  const { data } = await api.get<{ data: { task: Task } }>(`/tasks/${id}`);
  return data.data.task;
}
export async function saveTask(input: TaskInput, id?: string): Promise<Task> {
  const { data } = id
    ? await api.put<{ data: { task: Task } }>(`/tasks/${id}`, input)
    : await api.post<{ data: { task: Task } }>('/tasks', input);
  return data.data.task;
}
export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}
