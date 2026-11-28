import { z } from "zod";

const bookEventSchema = z.object({
  event_id: z.number().int().positive(),
  tickets_booked: z.number().int().positive(),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const fieldErrors = (error: z.ZodError) => {
  return error.issues.map((issue) => ({
    field: String(issue.path[0] ?? "body"),
    message: issue.message,
  }));
};

export const bookingValidation = { bookEventSchema, idParamSchema, fieldErrors };
