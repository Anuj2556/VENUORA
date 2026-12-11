import { z } from 'zod';
import { parseWithSchema } from './validate.js';

const createEventSchema = z.object({
  eventCode: z
    .string({ required_error: 'Event code is required.' })
    .trim()
    .min(2, 'Event code must be at least 2 characters long.')
    .transform((value) => value.toUpperCase()),
  name: z
    .string({ required_error: 'Event name is required.' })
    .trim()
    .min(2, 'Event name must be at least 2 characters long.'),
  description: z.string().trim().optional().default(''),
  venue: z
    .string({ required_error: 'Venue is required.' })
    .trim()
    .min(2, 'Venue must be at least 2 characters long.'),
  category: z
    .string({ required_error: 'Category is required.' })
    .trim()
    .min(2, 'Category must be at least 2 characters long.'),
  date: z.coerce
    .date({ invalid_type_error: 'Please provide a valid event date and time.' }),
  ticketPrice: z
    .number({
      required_error: 'Ticket price is required.',
      invalid_type_error: 'Ticket price must be a number.',
    })
    .min(0, 'Ticket price cannot be negative.'),
  totalSeats: z
    .number({
      required_error: 'Total seats is required.',
      invalid_type_error: 'Total seats must be a whole number.',
    })
    .int('Total seats must be a whole number.')
    .min(1, 'Total seats must be at least 1.'),
});

const updateEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .min(2, 'Event code must be at least 2 characters long.')
      .transform((value) => value.toUpperCase())
      .optional(),
    name: z
      .string()
      .trim()
      .min(2, 'Event name must be at least 2 characters long.')
      .optional(),
    description: z.string().trim().optional(),
    venue: z.string().trim().min(2, 'Venue must be at least 2 characters long.').optional(),
    category: z.string().trim().min(2, 'Category must be at least 2 characters long.').optional(),
    date: z.coerce
      .date({ invalid_type_error: 'Please provide a valid event date and time.' })
      .optional(),
    ticketPrice: z
      .number({ invalid_type_error: 'Ticket price must be a number.' })
      .min(0, 'Ticket price cannot be negative.')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });

const listEventsQuerySchema = z
  .object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    startDate: z.coerce
      .date({ invalid_type_error: 'Invalid startDate format.' })
      .optional(),
    endDate: z.coerce
      .date({ invalid_type_error: 'Invalid endDate format.' })
      .optional(),
    minPrice: z.coerce
      .number({ invalid_type_error: 'minPrice must be a valid number.' })
      .min(0, 'minPrice cannot be negative.')
      .optional(),
    maxPrice: z.coerce
      .number({ invalid_type_error: 'maxPrice must be a valid number.' })
      .min(0, 'maxPrice cannot be negative.')
      .optional(),
    includePast: z.enum(['true', 'false']).optional(),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    { message: 'minPrice cannot be greater than maxPrice.' },
  )
  .refine(
    (data) =>
      data.startDate === undefined ||
      data.endDate === undefined ||
      data.startDate <= data.endDate,
    { message: 'startDate cannot be after endDate.' },
  );

const addSeatsSchema = z.object({
  seats: z
    .number({
      required_error: 'Seat quantity is required.',
      invalid_type_error: 'Seat quantity must be a whole number.',
    })
    .int('Seat quantity must be a whole number.')
    .min(1, 'Seat quantity must be at least 1.'),
});

export function validateCreateEvent(body) {
  return parseWithSchema(createEventSchema, body);
}

export function validateUpdateEvent(body) {
  return parseWithSchema(updateEventSchema, body);
}

export function validateListEventsQuery(query) {
  return parseWithSchema(listEventsQuerySchema, query);
}

export function validateAddSeats(body) {
  return parseWithSchema(addSeatsSchema, body);
}
