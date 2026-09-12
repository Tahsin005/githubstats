import { NextRequest } from "next/server";
import { handleLanguagesRequest } from "@/lib/handler";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleLanguagesRequest(req);
}
