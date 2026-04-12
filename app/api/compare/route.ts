import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { v1Text, v2Text, taskType, audience, chosenFrame } = body;

  const prompt = `You are Structure Coach. A user has revised their explanation. Compare the two versions and provide a thorough analysis.

Task type: ${taskType || "not specified"}
Audience: ${audience || "general"}
Frame used for revision: ${chosenFrame?.title || "not specified"}

Version 1:
"${v1Text}"

Version 2:
"${v2Text}"

Respond with ONLY a valid JSON object in this exact format:
{
  "whatImproved": ["improvement 1", "improvement 2", "improvement 3"],
  "stillNeeds": ["remaining issue 1", "remaining issue 2"],
  "logicAnalysis": "2-3 sentences analyzing how the logical structure changed between the two versions — name specific structural shifts, not just 'better organized'",
  "optimizedExample": "A short polished paragraph (3-5 sentences) showing what an ideal version could look like, drawing the best from both versions and fixing remaining gaps. Write it in the same voice and topic as the user, not as a generic template."
}

Rules:
- whatImproved: 2-3 specific, concrete observations about how Version 2 is better
- stillNeeds: 1-2 honest observations about what still needs work (if Version 2 is already strong, keep this brief or omit)
- logicAnalysis: focus on structure — did they add a clear opening? better sequencing? stronger conclusion? name what changed
- optimizedExample: this is not a critique — it's a generous, concrete example of what the next iteration could look like
- If Version 2 is significantly better, lead with genuine acknowledgment
- Be specific — name what changed, don't just say "better structure"
- Do NOT output anything outside the JSON object`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    const comparison = JSON.parse(jsonMatch[0]);
    return NextResponse.json(comparison);
  } catch (err) {
    console.error("Compare API error:", err);
    return NextResponse.json({ error: "Failed to generate comparison" }, { status: 500 });
  }
}
