import express from 'express';
import multer from 'multer';
import { z } from 'zod';
import { requireAdmin } from '../middleware/require-admin.js';
import { blockedPlateService } from '../modules/blocked-plates/blocked-plates.service.js';
import {
  checkPlateSchema,
  createBlockedPlateSchema
} from '../modules/blocked-plates/blocked-plates.schemas.js';
import { processImageOcr } from '../modules/ocr/ocr.service.js';
import { authService } from '../modules/auth/auth.service.js';
import { HttpError } from '../middleware/error-handler.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 6 * 1024 * 1024
  }
});

export const apiRouter = express.Router();

apiRouter.post('/admin/login', (request, response) => {
  const schema = z.object({ password: z.string().min(1) });
  const { password } = schema.parse(request.body);

  response.json(authService.login(password));
});

apiRouter.get('/blocked-plates', requireAdmin, (request, response) => {
  const search = typeof request.query.search === 'string' ? request.query.search : undefined;
  response.json({ items: blockedPlateService.list(search) });
});

apiRouter.post('/blocked-plates', requireAdmin, (request, response) => {
  const payload = createBlockedPlateSchema.parse(request.body);
  const created = blockedPlateService.create(payload);
  response.status(201).json(created);
});

apiRouter.delete('/blocked-plates/:id', requireAdmin, (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id)) {
    throw new HttpError(400, 'Invalid blocked plate id');
  }

  blockedPlateService.remove(id);
  response.status(204).send();
});

apiRouter.post('/check-plate', (request, response) => {
  const payload = checkPlateSchema.parse(request.body);
  response.json(blockedPlateService.check(payload.plate));
});

apiRouter.post('/ocr/upload', requireAdmin, upload.single('image'), async (request, response, next) => {
  try {
    if (!request.file) {
      throw new HttpError(400, 'Image file is required');
    }

    const result = await processImageOcr(request.file.buffer);
    response.json(result);
  } catch (error) {
    next(error);
  }
});
