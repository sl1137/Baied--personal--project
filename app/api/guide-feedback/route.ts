import { chat } from "@/lib/ai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { question, hint, answer, previousRounds, scenarioContext, lang } = body;

  const prevContext = previousRounds?.length
    ? previousRounds
        .map((r: { question: string; answer: string }, i: number) => `Q${i + 1}: ${r.question}\nA${i + 1}: ${r.answer}`)
        .join("\n\n")
    : "None";

  const prompt = `You are Structure Coach, giving brief feedback on one step of guided thinking.

Scenario: ${scenarioContext || "general practice"}

Previous rounds:
${prevContext}

Current question: ${question}
Hint given: ${hint}
User's answer: "${answer}"

Give feedback: one sentence on what's on track (reference their actual words), one sentence pushing them to sharpen something specific.

Rules:
- Exactly 2 sentences, no more
- Be concrete — reference their words, not generic praise
- The second sentence should name what's missing or vague and suggest what to add
- Write in ${lang === "zh" ? "Chinese (简体中文)" : "English"}
- Do NOT use bullet points or markdown formatting
- Respond with ONLY a JSON object: { "feedback": "..." }`;

  try {
    const raw = await chat(prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");
    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ feedback: parsed.feedback || "" });
  } catch (err) {
    console.error("Guide feedback API error:", err);
    return NextResponse.json({ feedback: "" }, { status: 500 });
  }
}
