import { z } from "zod";

const dateField = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Invalid date",
});

const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  date: dateField,
  location: z.string().min(1),
  total_seats: z.number().int().positive(),
  price: z.number().nonnegative(),
});

const updateEventSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    date: dateField.optional(),
    location: z.string().min(1).optional(),
    total_seats: z.number().int().positive().optional(),
    price: z.number().nonnegative().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
    path: ["body"],
  });

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listQuerySchema = z.object({
  search: z.string().optional(),
});

const fieldErrors = (error: z.ZodError) => {
  return error.issues.map((issue) => ({
    field: String(issue.path[0] ?? "body"),
    message: issue.message,
  }));
};

export const eventValidation = {
  createEventSchema,
  updateEventSchema,
  idParamSchema,
  listQuerySchema,
  fieldErrors,
};
