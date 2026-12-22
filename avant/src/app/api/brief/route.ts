import { createBriefHandler } from "@/lib/brief/handler";
import { resolveNotifier } from "@/lib/brief/notifier";
import { clientKey } from "@/lib/rate-limit/memory";

export const dynamic = "force-dynamic";

const handleBrief = createBriefHandler();

export function POST(req: Request) {
  return handleBrief(req, resolveNotifier(), clientKey(req.headers));
}
