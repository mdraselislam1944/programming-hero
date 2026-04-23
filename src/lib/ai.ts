import OpenAI from "openai";

type FeedbackInput = {
  assignmentTitle: string;
  assignmentDescription: string;
  studentNote: string;
};

function buildFallbackFeedback({
  assignmentTitle,
  studentNote,
}: FeedbackInput) {
  const noteLength = studentNote.trim().length;
  const effortSignal =
    noteLength > 250
      ? "Strong effort shown in your explanation."
      : "Your summary is a good start, but it can be more detailed.";

  return [
    `Draft feedback for ${assignmentTitle}:`,
    effortSignal,
    "What went well: You submitted on time and provided a written rationale.",
    "Needs improvement: Add implementation details, edge-case handling, and testing evidence.",
    "Next step: Update your submission note with one concrete bug you faced and how you solved it.",
  ].join("\n");
}

export async function generatePreliminaryFeedback(input: FeedbackInput) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      text: buildFallbackFeedback(input),
      source: "fallback" as const,
    };
  }

  const client = new OpenAI({ apiKey });
  const prompt = [
    "You are assisting an instructor with concise, constructive feedback.",
    "Return plain text with sections: Strengths, Improvements, Next Steps.",
    "Keep it under 120 words.",
    `Assignment title: ${input.assignmentTitle}`,
    `Assignment description: ${input.assignmentDescription}`,
    `Student note: ${input.studentNote}`,
  ].join("\n");

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: prompt,
    });

    const text = response.output_text?.trim();
    if (!text) {
      return {
        text: buildFallbackFeedback(input),
        source: "fallback" as const,
      };
    }

    return {
      text,
      source: "openai" as const,
    };
  } catch {
    return {
      text: buildFallbackFeedback(input),
      source: "fallback" as const,
    };
  }
}
