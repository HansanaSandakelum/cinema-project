import * as z from 'zod';
import { mobileSchema } from '@/shared/lib/phone';

/** Plain text only. It is never shown as HTML. */
export const contentPageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  updatedAt: z.iso.date(),
  sections: z.array(z.object({ heading: z.string().optional(), paragraphs: z.array(z.string()) })),
});

export const advertiseInputSchema = z.object({
  name: z.string().trim().min(1),
  company: z.string().trim().min(1),
  email: z.email(),
  message: z.string().trim().min(1),
});
export const jobApplicationSchema = z.object({
  job: z.string().trim().min(1),
  name: z.string().trim().min(1),
  mobile: mobileSchema,
  email: z.email(),
  message: z.string().trim().min(1),
});

export type ContentPage = z.infer<typeof contentPageSchema>;
export type AdvertiseInput = z.infer<typeof advertiseInputSchema>;
export type JobApplication = z.infer<typeof jobApplicationSchema>;
