import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const signUpSchema = signInSchema.extend({
  full_name: z.string().trim().min(2, "Full name is required").max(120)
});
