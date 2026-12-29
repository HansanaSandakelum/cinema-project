import * as z from 'zod';
import { mobileSchema } from '@/shared/lib/phone';
import { foodItemSchema } from '@/features/food';
import { hallSchema } from '@/features/hall';
import { movieSchema } from '@/features/movies';
import { seatTypeSchema, showtimeSchema } from '@/features/showtimes';
import { moneySchema } from '@/shared/lib/money';

export const holdSchema = z.object({
  id: z.string(),
  showtimeId: z.string(),
  seatIds: z.array(z.string()).min(1),
  /** The server decides how long a hold lasts. */
  expiresAt: z.iso.datetime(),
});
export const holdInputSchema = z.object({
  showtimeId: z.string(),
  seatIds: z.array(z.string()).min(1),
});

export const foodChoiceSchema = z.object({ id: z.string(), quantity: z.int().min(1).max(20) });
export const pickupSchema = z.enum(['before', 'interval']);

export const quoteInputSchema = z.object({
  holdId: z.string(),
  food: z.array(foodChoiceSchema),
  promoCode: z.string().optional(),
  pointsToUse: z.int().min(0).optional(),
});
export const quoteSchema = z.object({
  lines: z.array(z.object({ label: z.string(), amount: moneySchema })),
  /** A positive amount that is taken off. */
  discount: moneySchema.optional(),
  pointsUsed: z.int().min(0),
  total: moneySchema,
  pointsEarned: z.int().min(0),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1),
  mobile: mobileSchema,
  email: z.email(),
});
export const bookingInputSchema = quoteInputSchema.extend({
  pickup: pickupSchema.optional(),
  contact: contactSchema,
});
export const bookingCreatedSchema = z.object({
  reference: z.string(),
  /** Lets a guest open this booking. Send it in a header, never in the address. */
  accessToken: z.string(),
  paymentRedirectUrl: z.string(),
});

export const bookingStatusSchema = z.enum(['pending', 'paid', 'failed', 'cancelled', 'refunded']);
export const bookingSchema = z.object({
  reference: z.string(),
  status: bookingStatusSchema,
  showtime: showtimeSchema,
  movie: movieSchema,
  hall: hallSchema,
  seats: z.array(z.object({ id: z.string(), type: seatTypeSchema, price: moneySchema })),
  food: z.array(
    foodItemSchema.pick({ id: true, name: true, price: true }).extend({ quantity: z.int().min(1) }),
  ),
  pickup: pickupSchema.optional(),
  total: moneySchema,
  /** Present once the booking is paid. */
  qrPayload: z.string().optional(),
  createdAt: z.iso.datetime(),
});

export type Hold = z.infer<typeof holdSchema>;
export type HoldInput = z.infer<typeof holdInputSchema>;
export type FoodChoice = z.infer<typeof foodChoiceSchema>;
export type Pickup = z.infer<typeof pickupSchema>;
export type QuoteInput = z.infer<typeof quoteInputSchema>;
export type Quote = z.infer<typeof quoteSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type BookingInput = z.infer<typeof bookingInputSchema>;
export type BookingStatus = z.infer<typeof bookingStatusSchema>;
export type Booking = z.infer<typeof bookingSchema>;
