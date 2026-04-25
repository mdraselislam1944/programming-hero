import { z } from "zod/v4";

export const difficultyOptions = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
] as const;

export const submissionStatusOptions = [
  "PENDING",
  "ACCEPTED",
  "NEEDS_IMPROVEMENT",
] as const;

export const loginFormSchema = z.object({
  email: z.email().trim(),
  password: z.string().min(6).max(128),
});

export const signupFormSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.email().trim(),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const assignmentFormSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  deadline: z
    .string()
    .min(1, "Deadline is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Enter a valid deadline",
    }),
  difficulty: z.enum(difficultyOptions),
});

export const assignmentDescriptionAssistFormSchema = z.object({
  title: z.string().trim().min(3).max(120),
  difficulty: z.enum(difficultyOptions),
  existingDescription: z.string().trim().max(2000).optional(),
});

export const submissionFormSchema = z.object({
  assignmentId: z.uuid(),
  submissionUrl: z.url(),
  note: z.string().trim().min(5).max(1500),
});

export const reviewFormSchema = z.object({
  submissionId: z.uuid(),
  status: z.enum(submissionStatusOptions),
  feedback: z.string().trim().max(2000).optional().or(z.literal("")),
  score: z
    .string()
    .optional()
    .refine((value) => {
      if (!value || !value.trim()) {
        return true;
      }
      const parsed = Number(value);
      return !Number.isNaN(parsed) && parsed >= 0 && parsed <= 100;
    }, "Score must be between 0 and 100"),
});

export const submissionIdFormSchema = z.object({
  submissionId: z.uuid(),
});

export const logoutFormSchema = z.object({});
