import * as z from "zod";

export const NewNoteSchema = z.object({
  content: z.string(),
  important: z.boolean().default(false),
});
