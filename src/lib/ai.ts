import OpenAI from "openai";

type FeedbackInput = {
  assignmentTitle: string;
  assignmentDescription: string;
  studentNote: string;
};

type AssignmentDescriptionInput = {
  title: string;
  difficulty: string;
  existingDescription?: string;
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

function buildFallbackAssignmentDescription({
  title,
  difficulty,
  existingDescription,
}: AssignmentDescriptionInput) {
  const normalizedDifficulty = difficulty.toLowerCase();
  const contextLine = existingDescription?.trim()
    ? `Context from your current draft: ${existingDescription.trim()}`
    : "No previous draft was provided.";

  return [
    `Build and submit: ${title}`,
    "",
    "Objective:",
    `Create a ${normalizedDifficulty} level solution that demonstrates clear problem-solving and code quality.`,
    "",
    "Requirements:",
    "1. Provide a working implementation and share a public repository or deployment link.",
    "2. Include a short README with setup instructions and key design choices.",
    "3. Handle at least one edge case and explain how it is handled.",
    "4. Add brief testing notes (manual or automated) and expected outcomes.",
    "",
    "Submission checklist:",
    "- Link to source code",
    "- Link to live demo (if applicable)",
    "- Short reflection on challenges and improvements",
    "",
    contextLine,
  ].join("\n");
}

export async function generateAssignmentDescriptionDraft(
  input: AssignmentDescriptionInput,
) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      text: buildFallbackAssignmentDescription(input),
      source: "fallback" as const,
    };
  }

  const client = new OpenAI({ apiKey });
  const prompt = [
    "You are helping an instructor write a concise, high-quality coding assignment description.",
    "Return plain text only.",
    "Use sections: Objective, Requirements, Submission Checklist.",
    "Keep it practical and classroom-ready. 130-220 words.",
    `Assignment title: ${input.title}`,
    `Difficulty: ${input.difficulty}`,
    `Existing draft (optional): ${input.existingDescription ?? "none"}`,
  ].join("\n");

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: prompt,
    });

    const text = response.output_text?.trim();
    if (!text) {
      return {
        text: buildFallbackAssignmentDescription(input),
        source: "fallback" as const,
      };
    }

    return {
      text,
      source: "openai" as const,
    };
  } catch {
    return {
      text: buildFallbackAssignmentDescription(input),
      source: "fallback" as const,
    };
  }
}
