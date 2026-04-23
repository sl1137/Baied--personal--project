import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { sessions } = body;

  const sessionSummaries = sessions
    .map(
      (s: { scenarioTitle: string; mode: string; dimensions: { key: string; score: number }[]; stillNeeds: string[] }, i: number) =>
        `Session ${i + 1} (${s.mode}): "${s.scenarioTitle}"
  Scores: ${s.dimensions.map((d: { key: string; score: number }) => `${d.key}=${d.score}`).join(", ")}
  Areas to improve: ${s.stillNeeds.length > 0 ? s.stillNeeds.join("; ") : "none noted"}`
    )
    .join("\n\n");

  const prompt = `You are Structure Coach, a practice tool for structured expression. Below are summaries of a user's recent practice sessions. Identify CROSS-SESSION patterns — recurring weaknesses or habits — and suggest 2-3 actionable coaching bullets.

${sessionSummaries}

Rules:
- Focus on patterns that repeat across multiple sessions, not single-session issues
- Write short, actionable bullets (max ~20 words each) — practice strategies, not content fixes
- Examples of good suggestions: "Try preparing one concrete example before each practice", "Focus opening sentences on the 'so what' for your audience"
- Do NOT repeat the per-session feedback verbatim
- Write in the same language as the session titles above
- Return ONLY a valid JSON object: { "suggestions": ["bullet 1", "bullet 2"] }
- 2-3 bullets max`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ suggestions: parsed.suggestions || [] });
  } catch (err) {
    console.error("Coaching suggestions API error:", err);
    return NextResponse.json({ suggestions: [] }, { status: 500 });
  }
}
