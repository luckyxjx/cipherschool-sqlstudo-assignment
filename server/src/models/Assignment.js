import mongoose from 'mongoose';

const columnSchema = new mongoose.Schema(
  {
    columnName: { type: String, required: true },
    dataType: { type: String, required: true }
  },
  { _id: false }
);

const sampleTableSchema = new mongoose.Schema(
  {
    tableName: { type: String, required: true },
    columns: { type: [columnSchema], default: [] },
    rows: { type: [mongoose.Schema.Types.Mixed], default: [] }
  },
  { _id: false }
);

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    brief: { type: String, required: true },
    description: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true
    },
    question: { type: String, required: true },
    requirements: { type: [String], default: [] },
    workspaceSchema: { type: String, required: true },
    sampleTables: { type: [sampleTableSchema], default: [] },
    expectedOutput: {
      type: {
        type: String,
        default: 'table'
      },
      value: mongoose.Schema.Types.Mixed
    }
  },
  { timestamps: true }
);

export const Assignment = mongoose.model('Assignment', assignmentSchema);
