import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { category, keyword } = body;

  const topicHint = keyword
    ? `The user is interested in: "${keyword}" (category: ${category})`
    : `Category: ${category}`;

  const prompt = `You are Structure Coach, a learning practice tool. Generate a concrete practice scenario for a user to explain something.

${topicHint}

Create a scenario that sets a realistic context (who you're talking to, why, what they care about) AND a specific question to answer within that context. The user needs enough situational detail to produce a real answer — a naked question like "Explain X" is not enough.

Respond with ONLY a valid JSON object:
{
  "scenario": "1-2 sentences setting the scene — who is asking, why, what context (e.g. 'You are in a final-round interview at a fintech startup. The hiring manager asks you to…')",
  "question": "The specific question to answer within that scenario (1 sentence)",
  "taskType": "concept" | "project" | "question",
  "suggestedAudience": "interviewer" | "professor" | "general"
}

- Use "concept" if explaining an idea or theory
- Use "project" if describing a system, tool, or project
- Use "question" if it is an open-ended opinion or analysis question
- scenario: make it feel real and specific, not generic
- question: concrete enough to answer in 3-5 sentences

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
