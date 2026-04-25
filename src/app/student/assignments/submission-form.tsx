"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod/v4";

import { submitAssignmentAction } from "@/app/student/actions";
import { Button } from "@/components/ui/button";
import { submissionFormSchema } from "@/lib/form-schemas";

type SubmissionFormValues = z.infer<typeof submissionFormSchema>;

type SubmissionFormProps = {
  assignmentId: string;
  defaultSubmissionUrl?: string;
  defaultNote?: string;
  isUpdate: boolean;
};

export function SubmissionForm({
  assignmentId,
  defaultSubmissionUrl,
  defaultNote,
  isUpdate,
}: SubmissionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubmissionFormValues>({
    resolver: zodResolver(submissionFormSchema as never),
    defaultValues: {
      assignmentId,
      submissionUrl: defaultSubmissionUrl ?? "",
      note: defaultNote ?? "",
    },
  });

  const onSubmit = (values: SubmissionFormValues) => {
    const formData = new FormData();
    formData.set("assignmentId", values.assignmentId);
    formData.set("submissionUrl", values.submissionUrl);
    formData.set("note", values.note);

    startTransition(async () => {
      await submitAssignmentAction(formData);
      router.refresh();
    });
  };

  return (
    <form className="mt-4 grid gap-3" onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("assignmentId")} />
      <div className="grid gap-1.5">
        <label className="text-sm font-medium" htmlFor={`url-${assignmentId}`}>
          Submission URL
        </label>
        <input
          id={`url-${assignmentId}`}
          type="url"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          placeholder="https://github.com/user/project"
          {...register("submissionUrl")}
        />
        {errors.submissionUrl ? (
          <p className="text-xs text-destructive">
            {errors.submissionUrl.message}
          </p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <label className="text-sm font-medium" htmlFor={`note-${assignmentId}`}>
          Submission note
        </label>
        <textarea
          id={`note-${assignmentId}`}
          rows={4}
          className="rounded-md border bg-background px-3 py-2 text-sm"
          placeholder="Explain your approach, tradeoffs, and what you want feedback on"
          {...register("note")}
        />
        {errors.note ? (
          <p className="text-xs text-destructive">{errors.note.message}</p>
        ) : null}
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending
          ? isUpdate
            ? "Updating..."
            : "Submitting..."
          : isUpdate
            ? "Update submission"
            : "Submit assignment"}
      </Button>
    </form>
  );
}
