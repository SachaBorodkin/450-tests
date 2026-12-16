import express from 'express';
import mongoose from 'mongoose';
import * as service from '../services/taskService.js';
import { validateTaskPayload } from '../utils/validation.js';
const router = express.Router();

const erreurValidation = (result) => ({
  error: result.errors.map((e) => `${e.field}: ${e.message}`).join('; '),
  errors: result.errors
});

router.get('/', async (req, res, next) => {
  try {
    const tasks = await service.listTasks();
    res.json(tasks);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'invalid task id' });
    const task = await service.getTaskById(req.params.id);
    res.json(task);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const result = validateTaskPayload(req.body);
    if (!result.ok) return res.status(400).json(erreurValidation(result));
    const created = await service.createTask(req.body);
    res.status(201).json(created);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'invalid task id' });
    const result = validateTaskPayload(req.body);
    if (!result.ok) return res.status(400).json(erreurValidation(result));
    const updated = await service.updateTask(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'task not found' });
    res.json(updated);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'invalid task id' });
    const deleted = await service.deleteTask(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'task not found' });
    res.status(204).send();
  } catch (e) { next(e); }
});

export default router;
