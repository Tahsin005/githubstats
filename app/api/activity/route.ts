import { NextRequest } from "next/server";
import { handleActivityRequest } from "@/lib/handler";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleActivityRequest(req);
}
