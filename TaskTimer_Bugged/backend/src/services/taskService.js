import Task from '../models/task.js';
export async function listTasks() { return Task.find({}).lean(); }
export async function getTaskById(id) { return Task.findById(id).lean(); }
export async function createTask(data) {
  const { _id, createdAt, updatedAt, ...fields } = data ?? {};
  return new Task(fields).save();
}
export async function updateTask(id, data) {
  const { _id, createdAt, updatedAt, ...fields } = data ?? {};
  return Task.findByIdAndUpdate(
    id,
    { ...fields, description: fields.description ?? '', updatedAt: new Date() },
    { new: true, runValidators: true }
  ).lean();
}
export async function deleteTask(id) {
  const doc = await Task.findByIdAndDelete(id);
  return doc ? doc.toObject() : null;
}
