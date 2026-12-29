import * as z from 'zod';
import { mobileSchema } from '@/shared/lib/phone';

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1),
  mobile: mobileSchema,
  email: z.email(),
  message: z.string().trim().min(1),
});
export type ContactMessage = z.infer<typeof contactMessageSchema>;
