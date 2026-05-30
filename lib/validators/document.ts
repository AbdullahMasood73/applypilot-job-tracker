import { z } from "zod";

export const documentTypes = ["resume version", "cover letter", "transcript", "portfolio", "other"] as const;

export const documentMetadataSchema = z.object({
  document_type: z.enum(documentTypes),
  file_name: z.string().trim().min(1),
  file_path: z.string().trim().min(1),
  file_size: z.number().int().nonnegative().optional(),
  mime_type: z.string().trim().optional()
});

export type DocumentMetadataValues = z.infer<typeof documentMetadataSchema>;
