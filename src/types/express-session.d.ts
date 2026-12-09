import 'express-session';

import type { SessionUser } from 'src/features/auth/domain/auth.types';

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}
