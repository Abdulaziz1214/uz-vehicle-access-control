import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { HttpError } from './error-handler.js';

export const requireAdmin = (request: Request, _response: Response, next: NextFunction): void => {
  const providedPassword = request.header('x-admin-password');

  if (providedPassword !== env.ADMIN_PASSWORD) {
    next(new HttpError(401, 'Unauthorized'));
    return;
  }

  next();
};
