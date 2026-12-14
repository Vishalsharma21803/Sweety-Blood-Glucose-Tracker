import type { User } from './user.ts';

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth. Read it through getUser(). */
      user?: User;
    }
  }
}
