import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { mode, taskType, audience, scenarioTitle, oneLineGoal, randomQuestion, lang } = body;

  const context = randomQuestion || oneLineGoal || scenarioTitle || "general practice";

  const prompt = `You are Structure Coach. The user is about to practice explaining something. Before they write a full answer, help them think through it with 3 progressive guiding questions.

Context:
- Mode: ${mode}
- Task: ${taskType}
- Audience: ${audience || "general"}
- Scenario: ${scenarioTitle || "not specified"}
- Topic: ${context}

Generate exactly 3 guiding questions that progressively help the user think deeper:
1. First question: help them identify the CORE point — what is the single most important thing to convey?
2. Second question: help them think about STRUCTURE — how to organize, what order, what to include/exclude
3. Third question: help them think about CONCRETENESS — what specific details, examples, or evidence make it convincing?

Each question should also have a short hint (1-2 sentences) that nudges them in the right direction without giving the answer.

IMPORTANT: Write ALL questions and hints in ${lang === "zh" ? "Chinese (简体中文)" : "English"}. This is non-negotiable regardless of the topic language.

Respond with ONLY a valid JSON object:
{
  "rounds": [
    { "question": "...", "hint": "..." },
    { "question": "...", "hint": "..." },
    { "question": "...", "hint": "..." }
  ]
}

Rules:
- Questions must be specific to THIS topic, not generic
- Questions should feel like a thoughtful coach, not a quiz
- Hints should nudge thinking, not prescribe answers
- Keep questions concise (under 30 words each)
- Keep hints brief (1-2 sentences)`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ rounds: parsed.rounds || [] });
  } catch (err) {
    console.error("Guide questions API error:", err);
    return NextResponse.json({ error: "Failed to generate guide questions" }, { status: 500 });
  }
}
