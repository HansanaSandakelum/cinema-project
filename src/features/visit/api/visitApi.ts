import * as z from 'zod';
import { apiRequest } from '@/shared/api/client';
import type { ContactMessage } from '../model/schemas';

export const sendMessage = (input: ContactMessage) =>
  apiRequest('/contact', { method: 'POST', body: input, schema: z.undefined() });
