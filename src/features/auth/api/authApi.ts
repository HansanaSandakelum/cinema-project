import * as z from 'zod';
import { memberSchema } from '@/features/account';
import { apiRequest } from '@/shared/api/client';
import type { CodeCheck } from '../model/schemas';

export const requestCode = (mobile: string) =>
  apiRequest('/auth/code', { method: 'POST', body: { mobile }, schema: z.undefined() });

/** Signs in, or joins when the number is new. The session is an httpOnly cookie. */
export const verifyCode = (input: CodeCheck) =>
  apiRequest('/auth/verify', { method: 'POST', body: input, schema: memberSchema });

export const signOut = () =>
  apiRequest('/auth/sign-out', { method: 'POST', schema: z.undefined() });
