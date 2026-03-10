import mongoose from 'mongoose';
import crypto from 'crypto';
import { Assignment } from '../models/Assignment.js';
import { UserProgress } from '../models/UserProgress.js';
import { executeAssignmentQuery } from '../services/queryService.js';
import { generateHint } from '../services/hintService.js';
import { evaluateExpectedOutput } from '../services/resultService.js';

const getUserId = (req, res) => {
  const explicitUserId = req.header('x-user-id');

  if (explicitUserId) {
    return explicitUserId;
  }

  const existingSessionId = req.header('x-session-id');

  if (existingSessionId) {
    return `session:${existingSessionId}`;
  }

  const generatedSessionId = crypto.randomUUID();
  res.setHeader('x-session-id', generatedSessionId);
  return `session:${generatedSessionId}`;
};

export const listAssignments = async (_req, res, next) => {
  try {
    const assignments = await Assignment.find({})
      .select('title brief description difficulty createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ assignments });
  } catch (error) {
    next(error);
  }
};

export const getAssignmentById = async (req, res, next) => {
  try {
    const userId = getUserId(req, res);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid assignment id.' });
    }

    const assignment = await Assignment.findById(req.params.id).lean();

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    const progress = await UserProgress.findOne({
      userId,
      assignmentId: assignment._id
    }).lean();

    return res.json({
      assignment,
      progress: progress || null
    });
  } catch (error) {
    next(error);
  }
};

export const executeQuery = async (req, res, next) => {
  try {
    const userId = getUserId(req, res);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid assignment id.' });
    }

    const assignment = await Assignment.findById(req.params.id).lean();

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    const sql = req.body?.sql || '';
    const execution = await executeAssignmentQuery({
      sql,
      workspaceSchema: assignment.workspaceSchema
    });

    const evaluation = execution.ok
      ? evaluateExpectedOutput({
          rows: execution.rows,
          expectedOutput: assignment.expectedOutput
        })
      : { isMatch: false };

    await UserProgress.findOneAndUpdate(
      {
        userId,
        assignmentId: assignment._id
      },
      {
        $set: {
          sqlQuery: sql,
          lastAttempt: new Date(),
          isCompleted: evaluation.isMatch
        },
        $inc: {
          attemptCount: 1
        }
      },
      {
        upsert: true,
        new: true
      }
    );

    res.status(execution.ok ? 200 : 400).json({
      ...execution,
      isCorrect: execution.ok ? evaluation.isMatch : false
    });
  } catch (error) {
    next(error);
  }
};

export const getHint = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid assignment id.' });
    }

    const assignment = await Assignment.findById(req.params.id).lean();

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    const response = await generateHint({
      assignment,
      sql: req.body?.sql || ''
    });

    res.json(response);
  } catch (error) {
    next(error);
  }
};
