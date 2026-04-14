import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { explanation, frame, taskType, audience } = body;

  if (!frame?.scaffolds?.length) {
    return NextResponse.json({ error: "Missing frame" }, { status: 400 });
  }

  const stepsList = frame.scaffolds
    .map((s: string, i: number) => `Step ${i + 1}: ${s}`)
    .join("\n");

  const prompt = `You are Structure Coach. Diagnose how well the user's explanation already covers each step of a chosen framework.

Frame: ${frame.title}
Task type: ${taskType || "not specified"}
Audience: ${audience || "general"}

Steps in the frame:
${stepsList}

User's explanation:
"${explanation}"

For each step IN ORDER, decide whether the user's current explanation has it COVERED, PARTIAL (touched but weak/vague), or MISSING entirely. Then write a short note (max ~18 words, in the same language as the user's explanation) that says concretely what they covered or what is missing. Reference real content from their answer when possible — do not be generic.

Respond with ONLY a valid JSON object in this exact format:
{
  "steps": [
    { "status": "covered" | "partial" | "missing", "note": "short concrete observation" }
  ]
}

Rules:
- Output exactly ${frame.scaffolds.length} step objects, in the same order as listed
- status MUST be one of: "covered", "partial", "missing"
- note: short, concrete, no generic praise
- Do NOT output anything outside the JSON object`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Diagnose-frame API error:", err);
    return NextResponse.json({ error: "Failed to diagnose frame" }, { status: 500 });
  }
}
