import { z } from "zod";

export const UserTableZod = z.object({
  id: z.uuid(),
  fbId: z.string(),
  email: z.email(),
  username: z
    .string()
    .min(1, "Username is required.")
    .max(16, "Username must be 16 characters or less")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  deleteScheduled: z.date().nullish(),
  createdBy: z.string(),
  createdAt: z.date().default(new Date()),
  modifiedBy: z.string().nullish(),
  modifiedAt: z.date().nullish(),
});

export type UserTableType = z.infer<typeof UserTableZod>;
