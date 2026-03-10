import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public issues?: string[]
  ) {
    super(message);
  }
}

export const errorHandler = (
  error: Error,
  _request: Request,
  response: Response,
  _next: NextFunction
): void => {
  if (error instanceof ZodError) {
    response.status(400).json({
      message: 'Invalid request payload',
      issues: error.issues.map((issue) => issue.message)
    });
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      message: error.message,
      issues: error.issues
    });
    return;
  }

  response.status(500).json({
    message: 'Internal server error'
  });
};
