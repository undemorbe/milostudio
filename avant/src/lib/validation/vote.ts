import { z } from "zod";
import { caseIds } from "@/data/cases";

export const voteSchema = z.object({
  caseId: z.string().refine((id) => caseIds.includes(id), { error: "Unknown case." }),
  choice: z.enum(["yes", "skip"]),
  /** Random per-browser id, hashed server-side. Lightweight duplicate guard only. */
  voterId: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/).optional(),
});

export type VoteRequest = z.infer<typeof voteSchema>;
