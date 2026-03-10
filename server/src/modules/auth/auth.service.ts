import { env } from '../../config/env.js';
import { HttpError } from '../../middleware/error-handler.js';

export const authService = {
  login(password: string) {
    if (password !== env.ADMIN_PASSWORD) {
      throw new HttpError(401, 'Invalid admin password');
    }

    return {
      ok: true
    };
  }
};
