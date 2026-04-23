import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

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

Give feedback in two parts:
1. **What's on track**: Name the specific idea or angle the user got right. Quote or paraphrase their words to show you read carefully. Explain WHY it works in context (e.g. "This works because interviewers want to see X").
2. **What to sharpen**: Identify what's missing, vague, or could be stronger. Give a concrete suggestion — not just "add more detail" but "for example, mention the specific metric you improved or the tool you chose and why". If their answer is too abstract, point out exactly which part and what kind of specificity would help.

Rules:
- Be specific to THEIR answer — reference their actual words
- 3-5 sentences total, flowing naturally
- Be honest and direct, not generic cheerleading
- Write in ${lang === "zh" ? "Chinese (简体中文)" : "English"}
- Do NOT use bullet points or markdown formatting
- Respond with ONLY a JSON object: { "feedback": "..." }`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ feedback: parsed.feedback || "" });
  } catch (err) {
    console.error("Guide feedback API error:", err);
    return NextResponse.json({ feedback: "" }, { status: 500 });
  }
}
