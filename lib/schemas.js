// lib/schemas.js
import { z } from 'zod';

export const accountSchema = z.object({
  name: z.string().min(1, { message: "Name is required." }),
  type: z.enum(["SAVINGS", "CHECKING"]),
  balance: z.string().min(1, { message: "Initial balance is required." }),
  isDefault: z.boolean().default(false),
});

export const formSchema = z.object({
  accountId: z.string().min(1, "Account is required."),
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.coerce.number().positive("Amount must be positive."),
  category: z.string().min(1, "Category is required."),
  date: z.date(),
  description: z.string().optional(),
  isRecurring: z.boolean().default(false), // <-- Add this
  recurringInterval: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]).optional(), // <-- Add this
}).superRefine((data, ctx) => {
  // If it's a recurring transaction, the interval must be selected
  if (data.isRecurring && !data.recurringInterval) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["recurringInterval"],
      message: "Interval is required for recurring transactions.",
    });
  }
});