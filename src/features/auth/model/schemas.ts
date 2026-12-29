import * as z from 'zod';
import { mobileSchema } from '@/shared/lib/phone';

export const codeRequestSchema = z.object({ mobile: mobileSchema });
export const codeCheckSchema = z.object({
  mobile: mobileSchema,
  code: z.string().regex(/^\d{6}$/),
});
export type CodeCheck = z.infer<typeof codeCheckSchema>;
