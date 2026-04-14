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
  "optimizedExample": "A suggested STRUCTURE — not a written-out answer. Output 4-6 short scaffold lines, each one a single sentence-stem with a [bracketed slot] the user fills in. Tailor the slots to the user's actual topic and the frame they used. One line per beat, separated by \\n. Do NOT write a finished paragraph.",
  "dimensions": [
    { "key": "clarity",      "score": 0, "comment": "1-2 sentence diagnosis of how clear and easy to follow Version 2 is, with one concrete tip if score < 80" },
    { "key": "structure",    "score": 0, "comment": "diagnosis of structural framing — opening, sequencing, closing" },
    { "key": "specificity",  "score": 0, "comment": "diagnosis of concrete details, evidence, examples vs vague generalities" },
    { "key": "logicalFlow",  "score": 0, "comment": "diagnosis of how ideas connect — transitions, cause/effect, dependencies" },
    { "key": "impact",       "score": 0, "comment": "diagnosis of how memorable and conclusive the ending lands" }
  ]
}

Rules:
- whatImproved: 2-3 SHORT scannable bullets (max ~12 words each). Concrete and specific, not full sentences. Think headline phrases like "Added a clear opening hook" not "You did a great job adding a clear opening hook to your answer"
- stillNeeds: 1-2 SHORT scannable bullets (max ~12 words each). Same headline style. Omit if Version 2 is already strong.
- logicAnalysis: focus on structure — did they add a clear opening? better sequencing? stronger conclusion? name what changed
- optimizedExample: a fill-in-the-blank scaffold, not a finished answer. Each line = one beat of the structure with at least one [bracketed slot] the user must complete. Slots should reference the user's topic concretely (e.g. "[the specific bug you fixed]" not "[your achievement]"). 4-6 lines max, newline-separated. Never write the user's content for them.
- dimensions: score Version 2 (the user's revised version) on each axis from 0 to 100. Be honest — use the full range. A solid but unremarkable answer should land 60-75, not 90+. Reserve 85+ for genuinely strong work.
- All five dimension keys MUST be present, in the order shown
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
    if (Array.isArray(comparison.dimensions)) {
      comparison.dimensions = comparison.dimensions.map((d: { key: string; score: number; comment: string }) => ({
        ...d,
        level: d.score >= 75 ? "high" : d.score >= 50 ? "medium" : "low",
      }));
    }
    return NextResponse.json(comparison);
  } catch (err) {
    console.error("Compare API error:", err);
    return NextResponse.json({ error: "Failed to generate comparison" }, { status: 500 });
  }
}
