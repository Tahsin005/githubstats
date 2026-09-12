import { NextRequest } from "next/server";
import { handleOverviewStatsRequest } from "@/lib/handler";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleOverviewStatsRequest(req);
}
