import * as z from 'zod';

export const hallSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  /** Short facts, such as the screen width and the sound system. */
  features: z.array(z.string()),
  seatCount: z.int().positive(),
  accessibleSeatCount: z.int().min(0),
  photoUrl: z.string().optional(),
});
export type Hall = z.infer<typeof hallSchema>;
