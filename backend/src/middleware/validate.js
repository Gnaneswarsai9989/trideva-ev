import { AppError } from "../utils/AppError.js";

/** Validates req.body against a zod schema and replaces it with the parsed value. */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    throw new AppError(details[0]?.message || "Invalid input", 422, details);
  }
  req.body = result.data;
  next();
};
