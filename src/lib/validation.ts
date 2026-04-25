import { z } from "zod";
import { Difficulty, SubmissionStatus } from "@/generated/prisma";

export const loginSchema = z.object({
  email: z.email().trim(),
  password: z.string().min(6).max(128),
});

export const signupSchema = z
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

export const assignmentSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  deadline: z.coerce.date(),
  difficulty: z.enum(Difficulty),
});

export const assignmentDescriptionAssistSchema = z.object({
  title: z.string().trim().min(3).max(120),
  difficulty: z.enum(Difficulty),
  existingDescription: z.string().trim().max(2000).optional(),
});

export const submissionSchema = z.object({
  assignmentId: z.string().uuid(),
  submissionUrl: z.url(),
  note: z.string().trim().min(5).max(1500),
});

export const reviewSchema = z.object({
  submissionId: z.string().uuid(),
  status: z.enum(SubmissionStatus),
  feedback: z.string().trim().max(2000).optional().or(z.literal("")),
  score: z
    .union([z.string(), z.number()])
    .transform((value) => {
      if (typeof value === "number") return value;
      const trimmed = value.trim();
      if (!trimmed) return undefined;
      const parsed = Number(trimmed);
      return Number.isNaN(parsed) ? Number.NaN : parsed;
    })
    .optional()
    .refine(
      (value) =>
        value === undefined ||
        (Number.isFinite(value) && value >= 0 && value <= 100),
      "Score must be between 0 and 100",
    ),
});
