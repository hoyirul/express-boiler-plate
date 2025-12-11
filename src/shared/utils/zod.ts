// src/shared/utils/zod-helper.ts
import { ZodError, ZodSchema } from "zod";
import { getMessage } from "@/shared/lang";
import { ValidationError } from "@/shared/utils/errors";

/**
 * Convert ZodError into keyed object
 * {
 *   fieldName: "message",
 *   ...
 * }
 */
export const parseZodErrors = (error: ZodError) => {
  const formatted: Record<string, string> = {};

  error.issues.forEach((issue) => {
    const key = issue.path[0] ? String(issue.path[0]) : "unknown";
    formatted[key] = issue.message;
  });

  return formatted;
};

/**
 * Validate payload using Zod schema and throw AppError if invalid
 * @param schema Zod schema
 * @param payload Input object
 * @param lang Current language for translation
 */
export const validateOrThrow = <T>(schema: ZodSchema<T>, payload: unknown, lang: string): T => {
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    const errors = parseZodErrors(parsed.error);
    const localizedErrors = Object.fromEntries(
      Object.entries(errors).map(([field, msgKey]) => [field, getMessage(lang, msgKey)])
    );

    throw ValidationError("api.common.validation_failed", localizedErrors);
  }

  return parsed.data;
};
