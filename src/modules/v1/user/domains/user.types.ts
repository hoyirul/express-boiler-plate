// src/modules/user/v1/validators/user.validator.ts
import { z } from "zod";

export const CreateUserSchema = z.object({
  name: z.string().min(1, "api.modules.user.validation.name.required").max(100, "api.modules.user.validation.name.max_length"),
  email: z.email("api.modules.user.validation.email.invalid"),
  password: z.string().min(6, "api.modules.user.validation.password.min_length"),
  status: z.enum(['active', 'inactive', 'banned']),
});

export const UpdateUserSchema = z.object({
  name: z.string().min(1, "api.modules.user.validation.name.required").optional(),
  email: z.email("api.modules.user.validation.email.invalid").optional(),
  password: z.string().min(6, "api.modules.user.validation.password.min_length").optional(),
  status: z.enum(['active', 'inactive', 'banned']).optional(),
});

export type CreateUserDTO = z.infer<typeof CreateUserSchema>;
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;
