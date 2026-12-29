import * as z from 'zod';

export const staffRoleSchema = z.enum([
  'manager',
  'scheduler',
  'box_office',
  'kitchen',
  'marketing',
]);
export const staffMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: staffRoleSchema,
  status: z.enum(['active', 'invited', 'disabled']),
  lastSignedInAt: z.iso.datetime().optional(),
});
export const invitationSchema = staffMemberSchema.pick({ name: true, email: true, role: true });
export const staffUpdateSchema = z
  .object({ role: staffRoleSchema, status: z.enum(['active', 'disabled']) })
  .partial();

export type StaffRole = z.infer<typeof staffRoleSchema>;
export type StaffMember = z.infer<typeof staffMemberSchema>;
export type Invitation = z.infer<typeof invitationSchema>;
export type StaffUpdate = z.infer<typeof staffUpdateSchema>;
