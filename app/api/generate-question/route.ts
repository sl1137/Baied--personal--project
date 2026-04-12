import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { category, keyword } = body;

  const topicHint = keyword
    ? `The user is interested in: "${keyword}" (category: ${category})`
    : `Category: ${category}`;

  const prompt = `You are Structure Coach, a learning practice tool. Generate a single clear practice question for a user to explain.

${topicHint}

The question should:
- Be specific enough to be answerable, not too broad
- Ask the user to explain, articulate, or describe something — not just give a yes/no answer
- Feel like something a smart interviewer or professor would ask
- Be genuinely interesting and worth practicing

Also determine the best taskType and audience for this question.

Respond with ONLY a valid JSON object:
{
  "question": "The practice question (1-2 sentences)",
  "taskType": "concept" | "project" | "question",
  "suggestedAudience": "interviewer" | "professor" | "general"
}

- Use "concept" if explaining an idea or theory
- Use "project" if describing a system, tool, or project
- Use "question" if it is an open-ended opinion or analysis question

Do NOT output anything outside the JSON.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    const data = JSON.parse(jsonMatch[0]);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Generate question error:", err);
    return NextResponse.json({ error: "Failed to generate question" }, { status: 500 });
  }
}
