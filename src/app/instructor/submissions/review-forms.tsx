"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod/v4";

import {
  generateAiFeedbackAction,
  updateSubmissionReviewAction,
} from "@/app/instructor/actions";
import { Button } from "@/components/ui/button";
import { reviewFormSchema, submissionIdFormSchema } from "@/lib/form-schemas";

type ReviewFormValues = z.infer<typeof reviewFormSchema>;
type SubmissionIdValues = z.infer<typeof submissionIdFormSchema>;

type SubmissionReviewFormProps = {
  submissionId: string;
  statusOptions: readonly string[];
  defaultStatus: string;
  defaultScore?: number | null;
  defaultFeedback?: string | null;
};

export function SubmissionReviewForm({
  submissionId,
  statusOptions,
  defaultStatus,
  defaultScore,
  defaultFeedback,
}: SubmissionReviewFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema as never),
    defaultValues: {
      submissionId,
      status: defaultStatus as ReviewFormValues["status"],
      score: defaultScore?.toString() ?? "",
      feedback: defaultFeedback ?? "",
    },
  });

  const onSubmit = (values: ReviewFormValues) => {
    const formData = new FormData();
    formData.set("submissionId", values.submissionId);
    formData.set("status", values.status);
    formData.set("feedback", values.feedback ?? "");
    formData.set("score", values.score ?? "");

    startTransition(async () => {
      await updateSubmissionReviewAction(formData);
      router.refresh();
    });
  };

  return (
    <form className="mt-4 grid gap-3" onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("submissionId")} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label
            className="text-sm font-medium"
            htmlFor={`status-${submissionId}`}
          >
            Status
          </label>
          <select
            id={`status-${submissionId}`}
            className="h-9 rounded-md border bg-background px-3 text-sm"
            {...register("status")}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {errors.status ? (
            <p className="text-xs text-destructive">{errors.status.message}</p>
          ) : null}
        </div>
        <div className="grid gap-1.5">
          <label
            className="text-sm font-medium"
            htmlFor={`score-${submissionId}`}
          >
            Score (0-100)
          </label>
          <input
            id={`score-${submissionId}`}
            type="number"
            min={0}
            max={100}
            step={0.1}
            className="h-9 rounded-md border bg-background px-3 text-sm"
            {...register("score")}
          />
          {errors.score ? (
            <p className="text-xs text-destructive">{errors.score.message}</p>
          ) : null}
        </div>
      </div>
      <div className="grid gap-1.5">
        <label
          className="text-sm font-medium"
          htmlFor={`feedback-${submissionId}`}
        >
          Feedback
        </label>
        <textarea
          id={`feedback-${submissionId}`}
          rows={4}
          className="rounded-md border bg-background px-3 py-2 text-sm"
          {...register("feedback")}
        />
        {errors.feedback ? (
          <p className="text-xs text-destructive">{errors.feedback.message}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Save review"}
        </Button>
      </div>
    </form>
  );
}

type GenerateAiFeedbackFormProps = {
  submissionId: string;
};

export function GenerateAiFeedbackForm({
  submissionId,
}: GenerateAiFeedbackFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { register, handleSubmit } = useForm<SubmissionIdValues>({
    resolver: zodResolver(submissionIdFormSchema as never),
    defaultValues: {
      submissionId,
    },
  });

  const onSubmit = (values: SubmissionIdValues) => {
    const formData = new FormData();
    formData.set("submissionId", values.submissionId);

    startTransition(async () => {
      await generateAiFeedbackAction(formData);
      router.refresh();
    });
  };

  return (
    <form className="mt-3" onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("submissionId")} />
      <Button type="submit" variant="outline" disabled={isPending}>
        {isPending ? "Generating..." : "Generate draft feedback"}
      </Button>
    </form>
  );
}
