import { NextRequest } from "next/server";
import { handleActivityRequest } from "@/lib/handler";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  segmentData: { params: Promise<{ username: string }> }
) {
  const { username } = await segmentData.params;
  return handleActivityRequest(req, username);
}
