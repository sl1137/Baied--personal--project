import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { mode, taskType, audience, scenarioTitle, oneLineGoal, focusTags, randomQuestion, explanation, guideRounds } = body;

  let contextBlock: string;
  if (mode === "random") {
    contextBlock = `Practice question: ${randomQuestion}`;
  } else if (mode === "scenario" || mode === "custom") {
    contextBlock = [
      scenarioTitle ? `Scenario: ${scenarioTitle}` : "",
      taskType ? `Task type: ${taskType}` : "",
      audience ? `Audience: ${audience}` : "",
      focusTags?.length ? `Focus areas: ${focusTags.join(", ")}` : "",
    ].filter(Boolean).join("\n");
  } else {
    contextBlock = oneLineGoal
      ? `Practice goal: ${oneLineGoal}`
      : "No specific context provided.";
  }

  const guideContext = guideRounds?.length
    ? `\nThe user went through guided thinking before writing. Their thought process:\n${guideRounds.map((r: { question: string; answer: string }, i: number) => `Q${i + 1}: ${r.question}\nA${i + 1}: ${r.answer}`).join("\n")}\n`
    : "";

  const prompt = `You are Structure Coach, an AI learning tool that helps users improve their explanations through structured feedback.

Context:
${contextBlock}
${guideContext}
User's explanation:
"${explanation}"

Analyze this explanation and respond with ONLY a valid JSON object in this exact format:
{
  "overallRead": "A concise 1-2 sentence read of what the explanation sounds like right now — be honest but supportive",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["specific improvement 1", "specific improvement 2", "specific improvement 3"],
  "suggestedFrames": [
    {
      "title": "Frame name",
      "description": "One sentence describing when to use this frame",
      "scaffolds": ["Scaffold question 1?", "Scaffold question 2?", "Scaffold question 3?"],
      "visualType": "linear"
    },
    {
      "title": "Frame name",
      "description": "One sentence describing when to use this frame",
      "scaffolds": ["Scaffold question 1?", "Scaffold question 2?", "Scaffold question 3?"],
      "visualType": "triangle"
    },
    {
      "title": "Frame name",
      "description": "One sentence describing when to use this frame",
      "scaffolds": ["Scaffold question 1?", "Scaffold question 2?", "Scaffold question 3?"],
      "visualType": "layered"
    }
  ],
  "recommendedFrameIndex": 0,
  "recommendationReason": "A diagnostic 2-sentence explanation. Sentence 1: name what the user's current answer DOES and what it is MISSING (e.g. 'Your current answer focuses on X, but it does not yet explain Y'). Sentence 2: state how this frame helps add those missing layers (e.g. 'This frame helps you add those missing layers'). Do not name the frame — just describe what it does."
}

Rules:
- strengths: 2-3 items, acknowledge what's genuinely there
- improvements: exactly 3 items, specific and actionable, not generic
- suggestedFrames: exactly 3 frames suited to this task type and explanation
- visualType must be one of: "linear" (step-by-step flow A→B→C), "triangle" (hierarchy, most important on top), "funnel" (broad to specific), "layered" (context → main point → detail)
- recommendedFrameIndex: index (0, 1, or 2) of the single best frame for THIS user's specific weaknesses
- recommendationReason: diagnostic, 2 sentences. First sentence describes what the user's answer currently does AND what it lacks (concrete observation, not generic). Second sentence says how this frame addresses those gaps. Do not mention the frame by name; refer to it as "this frame".
- If explanation is very short, note it's too brief but still provide useful feedback
- Tone: thoughtful, calm, practical — not a teacher marking mistakes, not a cheerleader
- Do NOT rewrite the explanation or give the answer
- Do NOT output anything outside the JSON object`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    const feedback = JSON.parse(jsonMatch[0]);
    return NextResponse.json(feedback);
  } catch (err) {
    console.error("Feedback API error:", err);
    return NextResponse.json({ error: "Failed to generate feedback" }, { status: 500 });
  }
}
