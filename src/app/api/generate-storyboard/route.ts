import { NextResponse } from "next/server";
import { GenerateStoryboardRequestSchema } from "@/lib/api-schemas";
import { generateStoryboardWithGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GenerateStoryboardRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Input tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await generateStoryboardWithGemini(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Gagal menyusun storyboard", message: String(err) },
      { status: 500 }
    );
  }
}
