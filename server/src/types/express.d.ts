/* eslint-disable @typescript-eslint/no-namespace */

declare namespace Express {
  interface Request {
    user?: {
      userId: string;
      role: 'student' | 'admin';
      campus: string;
      isEmailVerified: boolean;
    };
  }
}
