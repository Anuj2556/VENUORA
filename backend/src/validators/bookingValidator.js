import { z } from 'zod';
import { parseWithSchema } from './validate.js';

const bookTicketsSchema = z.object({
  ticketQuantity: z
    .number({
      required_error: 'Ticket quantity is required.',
      invalid_type_error: 'Ticket quantity must be a whole number.',
    })
    .int('Ticket quantity must be a whole number.')
    .min(1, 'Minimum ticket quantity is 1.'),
});

/**
 * Validate ticket booking request payload.
 */
export function validateBookTickets(body) {
  return parseWithSchema(bookTicketsSchema, body);
}
