import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { description } = body;

  const prompt = `You are Structure Coach. A user has described a practice scenario they want to work on. Polish this into a clean, structured scenario format.

User's description: "${description}"

Turn this into a well-defined practice scenario. Be specific and concrete. If the description is vague, make reasonable inferences.

Respond with ONLY a valid JSON object:
{
  "title": "Short scenario title (4-7 words)",
  "description": "One clear sentence describing what this scenario is for",
  "category": "career" | "academic",
  "preset": {
    "taskType": "concept" | "project" | "question",
    "audience": "interviewer" | "professor" | "general" | "other",
    "exampleGoal": "A concrete one-sentence goal for this practice session",
    "suggestedFocusTags": ["tag1", "tag2", "tag3"]
  }
}

For category, infer "career" if it sounds like a job/interview/work context, otherwise "academic" for school/research/learning contexts.

For suggestedFocusTags, pick exactly 3 from this list:
main idea, definition, why it matters, example, logical flow, key feature, what makes it different, my role, conclusion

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
    console.error("Polish scenario error:", err);
    return NextResponse.json({ error: "Failed to polish scenario" }, { status: 500 });
  }
}
