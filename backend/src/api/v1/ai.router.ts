import { Router, Response, NextFunction } from 'express';
import { requireAuth, AuthRequest } from '../../middleware/auth.middleware';
import aiService from '../../services/ai.service';
import { TaskType } from '@prisma/client';

const router = Router();

router.use(requireAuth);

// Create AI task
router.post('/enhance', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { albumId, taskType, input } = req.body;

    if (!taskType || !input) {
      return res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Task type and input are required',
        },
      });
    }

    // Validate task type
    if (!Object.values(TaskType).includes(taskType)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_TASK_TYPE',
          message: `Invalid task type. Must be one of: ${Object.values(TaskType).join(', ')}`,
        },
      });
    }

    const task = await aiService.createTask(req.userId!, taskType, input);

    // Convert BigInt to number if needed
    const response = {
      ...task,
      credits: Number(task.credits),
    };

    res.json(response);
  } catch (error: any) {
    if (error.code === 'INSUFFICIENT_CREDITS') {
      return res.status(402).json({
        error: {
          code: error.code,
          message: error.message,
        },
      });
    }
    if (error.message.includes('required')) {
      return res.status(400).json({
        error: {
          code: 'INVALID_INPUT',
          message: error.message,
        },
      });
    }
    next(error);
  }
});

// Get task status
router.get('/tasks/:taskId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await aiService.getTask(req.params.taskId, req.userId!);

    if (!task) {
      return res.status(404).json({
        error: {
          code: 'TASK_NOT_FOUND',
          message: 'Task not found',
        },
      });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
});

// Get user's tasks
router.get('/tasks', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const tasks = await aiService.getUserTasks(req.userId!);
    res.json({ items: tasks, total: tasks.length });
  } catch (error) {
    next(error);
  }
});

export default router;