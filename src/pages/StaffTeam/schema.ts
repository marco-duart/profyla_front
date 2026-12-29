import { z } from "zod";
import { buildInvite } from "../../utils/team";

export const inviteSchema = z
  .object({
    channel: z.enum(["email", "whatsapp"]),
    contact: z.string(),
    role: z.enum(["recruiter", "admin"]),
  })
  .superRefine(({ channel, contact, role }, context) => {
    const built = buildInvite(channel, contact, role);
    if (!built.ok) context.addIssue({ code: "custom", path: ["contact"], message: built.error });
  });

export type InviteValues = z.infer<typeof inviteSchema>;
