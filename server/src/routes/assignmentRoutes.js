import { Router } from 'express';
import {
  executeQuery,
  getAssignmentById,
  getHint,
  listAssignments
} from '../controllers/assignmentController.js';

export const assignmentRouter = Router();

assignmentRouter.get('/', listAssignments);
assignmentRouter.get('/:id', getAssignmentById);
assignmentRouter.post('/:id/execute', executeQuery);
assignmentRouter.post('/:id/hint', getHint);
