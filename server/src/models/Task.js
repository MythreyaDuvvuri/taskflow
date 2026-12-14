import mongoose from 'mongoose';

// Schema for out tasks
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'], // Forcing a title
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    dueDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    category: {
      type: String,
      enum: ['General', 'Work', 'Personal', 'Study'],
      default: 'General',
    },
    // Marks whether the task is in Trash; new tasks remain active by default.
    isDeleted: {
      type: Boolean,
      default: false,
    },
    // Records when the task entered Trash; active tasks have no deletion date.
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const Task = mongoose.model('Task', taskSchema);

export default Task;
