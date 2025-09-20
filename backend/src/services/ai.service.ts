import { AITask, TaskType, TaskStatus } from '@prisma/client';
import prisma from '../lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export interface AIEnhanceInput {
  albumId?: string;
  pageId?: string;
  text?: string;
  enhancementType?: string;
  tone?: string;
  language?: string;
  prompt?: string;
  maxLength?: number;
  temperature?: number;
  format?: string;
  mediaIds?: string[];
  optimizationType?: string;
  targetQuality?: number;
  targetFormat?: string;
}

export class AIService {
  private readonly CREDIT_COSTS = {
    ENHANCE: 2,
    GENERATE: 3,
    OPTIMIZE: 1,
  };

  async createTask(
    userId: string,
    taskType: TaskType,
    input: AIEnhanceInput
  ): Promise<AITask> {
    // Validate input
    if (!input || Object.keys(input).length === 0) {
      throw new Error('Input is required');
    }

    // Check if task type is valid
    if (!Object.values(TaskType).includes(taskType)) {
      throw new Error('Invalid task type');
    }

    // Special validations based on task type
    if (taskType === TaskType.ENHANCE && !input.text && !input.pageId) {
      throw new Error('Text or page ID is required for enhancement');
    }

    if (taskType === TaskType.GENERATE && !input.prompt) {
      throw new Error('Prompt is required for generation');
    }

    // Check user credits
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const creditCost = this.CREDIT_COSTS[taskType];
    if (user.aiCredits < creditCost) {
      const error = new Error('Insufficient AI credits');
      (error as any).code = 'INSUFFICIENT_CREDITS';
      (error as any).statusCode = 402;
      throw error;
    }

    // Check for expensive requests
    if (input.maxLength && input.maxLength > 5000) {
      const extraCost = Math.ceil(input.maxLength / 5000) * creditCost;
      if (user.aiCredits < extraCost) {
        const error = new Error('Insufficient AI credits for this request size');
        (error as any).code = 'INSUFFICIENT_CREDITS';
        (error as any).statusCode = 402;
        throw error;
      }
    }

    // Create AI task
    const task = await prisma.aITask.create({
      data: {
        userId,
        albumId: input.albumId,
        taskType,
        input: input as any,
        status: TaskStatus.PENDING,
        credits: creditCost,
      },
    });

    // Deduct credits
    await prisma.user.update({
      where: { id: userId },
      data: {
        aiCredits: {
          decrement: creditCost,
        },
      },
    });

    // Start processing (async)
    this.processTask(task.id).catch(console.error);

    return task;
  }

  async getTask(taskId: string, userId: string): Promise<AITask | null> {
    const task = await prisma.aITask.findUnique({
      where: { id: taskId },
    });

    // Check ownership
    if (task && task.userId !== userId) {
      return null;
    }

    return task;
  }

  async getUserTasks(
    userId: string,
    options: {
      status?: TaskStatus;
      limit?: number;
    } = {}
  ): Promise<AITask[]> {
    const tasks = await prisma.aITask.findMany({
      where: {
        userId,
        ...(options.status && { status: options.status }),
      },
      take: options.limit || 50,
      orderBy: { createdAt: 'desc' },
    });

    return tasks;
  }

  private async processTask(taskId: string): Promise<void> {
    try {
      // Update status to processing
      await prisma.aITask.update({
        where: { id: taskId },
        data: {
          status: TaskStatus.PROCESSING,
          startedAt: new Date(),
        },
      });

      // Get task details
      const task = await prisma.aITask.findUnique({
        where: { id: taskId },
      });

      if (!task) return;

      // Process based on task type
      let output: any;

      switch (task.taskType) {
        case TaskType.ENHANCE:
          output = await this.enhanceContent(task.input as AIEnhanceInput);
          break;
        case TaskType.GENERATE:
          output = await this.generateContent(task.input as AIEnhanceInput);
          break;
        case TaskType.OPTIMIZE:
          output = await this.optimizeMedia(task.input as AIEnhanceInput);
          break;
      }

      // Update task with output
      await prisma.aITask.update({
        where: { id: taskId },
        data: {
          status: TaskStatus.COMPLETED,
          output,
          completedAt: new Date(),
        },
      });
    } catch (error: any) {
      // Mark task as failed
      await prisma.aITask.update({
        where: { id: taskId },
        data: {
          status: TaskStatus.FAILED,
          output: { error: error.message },
          completedAt: new Date(),
        },
      });
    }
  }

  private async enhanceContent(input: AIEnhanceInput): Promise<any> {
    // TODO: Implement actual AI enhancement using OpenAI API

    // Validate input
    if (!input.text && !input.pageId) {
      throw new Error('No content to enhance');
    }

    // Mock enhanced content for testing
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing

    return {
      enhancedContent: `Enhanced version of: ${input.text || 'page content'}.
        This content has been improved with better structure, clarity, and engagement.
        The tone is ${input.tone || 'professional'} and the language is ${input.language || 'en'}.`,
      improvements: [
        'Improved clarity and readability',
        'Enhanced sentence structure',
        'Added engaging elements',
      ],
    };
  }

  private async generateContent(input: AIEnhanceInput): Promise<any> {
    // TODO: Implement actual AI generation using OpenAI API

    if (!input.prompt) {
      throw new Error('Prompt is required for generation');
    }

    // Mock generated content for testing
    await new Promise(resolve => setTimeout(resolve, 2000));

    const generatedText = `Generated content based on prompt: "${input.prompt}".
      This is an example of AI-generated content that matches your requirements.
      The content is formatted as ${input.format || 'plain text'} with a maximum length of ${input.maxLength || 500} characters.`;

    return {
      generatedContent: generatedText.substring(0, input.maxLength || 500),
      metadata: {
        prompt: input.prompt,
        temperature: input.temperature || 0.7,
        format: input.format || 'plain',
      },
    };
  }

  private async optimizeMedia(input: AIEnhanceInput): Promise<any> {
    // TODO: Implement actual media optimization

    if (!input.mediaIds || input.mediaIds.length === 0) {
      throw new Error('Media IDs are required for optimization');
    }

    // Mock optimization result
    await new Promise(resolve => setTimeout(resolve, 1500));

    return {
      optimizedMedia: input.mediaIds.map(id => ({
        originalId: id,
        optimizedId: uuidv4(),
        originalSize: 5000000,
        optimizedSize: 2000000,
        compressionRatio: 0.6,
        format: input.targetFormat || 'webp',
      })),
      totalSaved: 3000000 * input.mediaIds.length,
    };
  }
}

export default new AIService();