import { NextRequest } from "next/server";
import { handleStreakRequest } from "@/lib/handler";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleStreakRequest(req);
}
