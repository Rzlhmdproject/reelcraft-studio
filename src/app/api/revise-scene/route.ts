import { NextResponse } from "next/server";
import { ReviseSceneRequestSchema } from "@/lib/api-schemas";
import { reviseSceneWithGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ReviseSceneRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Input revisi tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await reviseSceneWithGemini(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Gagal merevisi adegan", message: String(err) },
      { status: 500 }
    );
  }
}
