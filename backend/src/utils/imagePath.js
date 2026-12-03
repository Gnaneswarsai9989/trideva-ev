import { z } from "zod";

export const imagePath = z
  .string()
  .trim()
  .max(1000)
  .regex(/^(\/uploads\/[\w./-]+|https?:\/\/\S+)$/i, "Image must be an uploaded file or a web link");
