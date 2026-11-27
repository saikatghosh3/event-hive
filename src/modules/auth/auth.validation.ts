import { z } from "zod";

const signupSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["attendee", "organizer"]).optional().default("attendee"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const fieldErrors = (error: z.ZodError) => {
  return error.issues.map((issue) => ({
    field: String(issue.path[0] ?? "body"),
    message: issue.message,
  }));
};

export const authValidation = { signupSchema, loginSchema, fieldErrors };
