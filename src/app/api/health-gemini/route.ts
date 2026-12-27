import { NextResponse } from "next/server";
import { checkGeminiHealth } from "@/lib/gemini";

export async function GET() {
  const status = await checkGeminiHealth();
  return NextResponse.json(status, { status: 200 });
}
