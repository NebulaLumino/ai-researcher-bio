import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const { careerDetails, papers, achievements, bioType } = await req.json();

  if (!careerDetails || careerDetails.trim().length < 10) {
    return NextResponse.json({ error: "Please provide your career details." }, { status: 400 });
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });

  const systemPrompt = `You are an expert academic bio writer and science communicator. Generate compelling, tailored academic biographies for various contexts.

Follow this format:

# Academic Biography — [Bio Type]

## Short Bio ([~100 words])
[Concise, compelling overview of expertise, current role, and research focus. Suitable for conference programs, faculty pages, or grant applications.]

## Medium Bio ([~250 words])
[Expanded version including research trajectory, key contributions, notable achievements, and broader impact. Suitable for workshop descriptions, visiting scholar introductions.]

## Long Bio ([~500 words])
[Full narrative including research background, career trajectory, key publications/achievements, leadership roles, collaborative work, mentorship, and future directions. Suitable for institutional pages, major awards.]

## LinkedIn-Style Summary
[Modern, achievement-focused LinkedIn About section with keywords for discoverability]

## Key Talking Points
[5 bullet points of quotable facts/achievements for media or introduction purposes]

Adapt tone for ${bioType || "general academic"} context. Be specific and concrete, not vague. Use active voice.`;
  const userPrompt = `Career Details: ${careerDetails}
Key Papers: ${papers || "Not specified"}
Achievements: ${achievements || "Not specified"}
Bio Type/Context: ${bioType || "General academic"}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2500,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
