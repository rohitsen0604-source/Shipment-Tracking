import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email address is required." })
    .trim()
    .email("Please enter a valid email address.")
    .transform((v) => v.toLowerCase()),
  password: z
    .string({ required_error: "Password is required." })
    .min(1, "Password is required."),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const updateProfileSchema = z.object({
  name: z
    .string({ required_error: "Administrator name is required." })
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: "Current password is required." })
      .min(1, "Current password is required."),
    newPassword: z
      .string({ required_error: "New password is required." })
      .min(8, "New password must be at least 8 characters.")
      .max(128, "New password cannot exceed 128 characters.")
      .regex(/[A-Z]/, "New password must include at least one uppercase letter.")
      .regex(/[a-z]/, "New password must include at least one lowercase letter.")
      .regex(/[0-9]/, "New password must include at least one number."),
    confirmPassword: z
      .string({ required_error: "Please confirm your new password." })
      .min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from your current password.",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
