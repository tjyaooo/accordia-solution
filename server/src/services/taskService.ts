import { Types } from 'mongoose';
import { Task } from '../models/Task';
import { AppError } from '../utils/AppError';

export type TaskInput = {
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
};
export type TaskQuery = {
  status?: 'pending' | 'in_progress' | 'completed';
  page: number;
  limit: number;
};
const taskView = (task: {
  _id: unknown;
  title: string;
  description?: string;
  status: string;
  priority: string;
  userId: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: String(task._id),
  title: task.title,
  description: task.description ?? '',
  status: task.status,
  priority: task.priority,
  userId: String(task.userId),
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
});

export async function list(query: TaskQuery, ownerId?: Types.ObjectId) {
  const filter: Record<string, unknown> = {};
  if (ownerId) filter.userId = ownerId;
  if (query.status) filter.status = query.status;
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    Task.countDocuments(filter),
  ]);
  return {
    tasks: tasks.map(taskView),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}
export async function listAll(query: TaskQuery) {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  type AdminTask = Parameters<typeof taskView>[0] & { ownerName?: string };
  const [tasks, total] = await Promise.all([
    Task.aggregate<AdminTask>([
      { $match: filter },
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'owner' } },
      { $unwind: { path: '$owner', preserveNullAndEmptyArrays: true } },
      { $project: { title: 1, description: 1, status: 1, priority: 1, userId: 1, createdAt: 1, updatedAt: 1, ownerName: '$owner.name' } },
      { $sort: { createdAt: -1 } },
      { $skip: (query.page - 1) * query.limit },
      { $limit: query.limit },
    ]),
    Task.countDocuments(filter),
  ]);
  return {
    tasks: tasks.map((task) => ({ ...taskView(task), ownerName: task.ownerName ?? 'Deleted user' })),
    pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  };
}
export async function create(userId: Types.ObjectId, input: TaskInput) {
  return taskView(await Task.create({ ...input, userId }));
}
export async function getById(id: string, requestingUserId: Types.ObjectId, isAdmin: boolean) {
  if (!Types.ObjectId.isValid(id)) throw new AppError(404, 'Task not found');
  const task = await Task.findById(id);
  if (!task) throw new AppError(404, 'Task not found');
  if (!isAdmin && !task.userId.equals(requestingUserId))
    throw new AppError(403, 'You cannot access this task');
  return task;
}
export async function update(id: string, userId: Types.ObjectId, input: TaskInput) {
  const task = await getById(id, userId, false);
  Object.assign(task, input);
  await task.save();
  return taskView(task);
}
export async function remove(id: string, userId: Types.ObjectId): Promise<void> {
  const task = await getById(id, userId, false);
  await task.deleteOne();
}
export { taskView };
