import type { RequestHandler } from 'express';
import * as taskService from '../services/taskService';
import { taskQuerySchema } from '../validators/task';

export const listMine: RequestHandler = async (req, res, next) => {
  try {
    res.json({ data: await taskService.list(taskQuerySchema.parse(req.query), req.auth!.userId) });
  } catch (error) {
    next(error);
  }
};
export const listAll: RequestHandler = async (req, res, next) => {
  try {
    res.json({ data: await taskService.listAll(taskQuerySchema.parse(req.query)) });
  } catch (error) {
    next(error);
  }
};
export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json({ data: { task: await taskService.create(req.auth!.userId, req.body) } });
  } catch (error) {
    next(error);
  }
};
export const getOne: RequestHandler = async (req, res, next) => {
  try {
    const task = await taskService.getById(
      String(req.params.id),
      req.auth!.userId,
      req.auth!.role === 'admin',
    );
    res.json({ data: { task: taskService.taskView(task) } });
  } catch (error) {
    next(error);
  }
};
export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json({
      data: { task: await taskService.update(String(req.params.id), req.auth!.userId, req.body) },
    });
  } catch (error) {
    next(error);
  }
};
export const remove: RequestHandler = async (req, res, next) => {
  try {
    await taskService.remove(String(req.params.id), req.auth!.userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
