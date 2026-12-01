import { InferSchemaType, model, Schema } from 'mongoose';

const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

taskSchema.index({ userId: 1, createdAt: -1 });
export type TaskDocument = InferSchemaType<typeof taskSchema>;
export const Task = model('Task', taskSchema);
