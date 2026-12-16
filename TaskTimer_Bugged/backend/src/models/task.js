import mongoose from 'mongoose';
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  // createdAt est posé par le serveur : le setter ignore toute valeur fournie par le client.
  createdAt: { type: Date, default: Date.now, immutable: true, set: () => new Date() },
  updatedAt: { type: Date, default: Date.now },
  dueDate: { type: Date }
}, { collection: 'tasks' });
TaskSchema.pre('save', function (next) { this.updatedAt = new Date(); next(); });
TaskSchema.pre('findOneAndUpdate', function (next) { this.set({ updatedAt: new Date() }); next(); });
export default mongoose.model('Task', TaskSchema);
