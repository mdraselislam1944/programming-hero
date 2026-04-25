"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod/v4";

import {
  createAssignmentAction,
  improveAssignmentDescriptionAction,
} from "@/app/instructor/actions";
import { Button } from "@/components/ui/button";
import {
  assignmentDescriptionAssistFormSchema,
  assignmentFormSchema,
} from "@/lib/form-schemas";

type AssignmentFormValues = z.infer<typeof assignmentFormSchema>;

type CreateAssignmentFormProps = {
  difficultyOptions: readonly string[];
};

export function CreateAssignmentForm({
  difficultyOptions,
}: CreateAssignmentFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isGenerating, startGeneratingTransition] = useTransition();
  const [assistantMeta, setAssistantMeta] = useState<string | null>(null);
  const [assistantError, setAssistantError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentFormSchema as never),
    defaultValues: {
      title: "",
      description: "",
      deadline: "",
      difficulty: difficultyOptions[0] as AssignmentFormValues["difficulty"],
    },
  });

  const onSubmit = (values: AssignmentFormValues) => {
    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("description", values.description);
    formData.set("deadline", values.deadline);
    formData.set("difficulty", values.difficulty);

    startTransition(async () => {
      await createAssignmentAction(formData);
      reset({
        title: "",
        description: "",
        deadline: "",
        difficulty: difficultyOptions[0] as AssignmentFormValues["difficulty"],
      });
      router.refresh();
    });
  };

  const onGenerateDescription = () => {
    setAssistantError(null);
    setAssistantMeta(null);

    const values = getValues();
    const parsed = assignmentDescriptionAssistFormSchema.safeParse({
      title: values.title,
      difficulty: values.difficulty,
      existingDescription: values.description,
    });

    if (!parsed.success) {
      const titleError = parsed.error.flatten().fieldErrors.title?.[0];
      if (titleError) {
        setError("title", {
          message: titleError,
        });
      }
      return;
    }

    clearErrors("title");

    const formData = new FormData();
    formData.set("title", parsed.data.title);
    formData.set("difficulty", parsed.data.difficulty);
    formData.set("existingDescription", parsed.data.existingDescription ?? "");

    startGeneratingTransition(async () => {
      const result = await improveAssignmentDescriptionAction(formData);
      if (result?.error) {
        setAssistantError(result.error);
        return;
      }

      if (result?.description) {
        setValue("description", result.description, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      if (result?.source) {
        setAssistantMeta("Description draft updated.");
      }
    });
  };

  return (
    <form
      className="grid gap-4 rounded-xl border bg-card p-5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <h2 className="text-lg font-semibold">Create assignment</h2>
      <div className="grid gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          placeholder="Build a task manager API"
          {...register("title")}
        />
        {errors.title ? (
          <p className="text-xs text-destructive">{errors.title.message}</p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          className="rounded-md border bg-background px-3 py-2 text-sm"
          placeholder="Explain requirements, expected output, and rubric"
          {...register("description")}
        />
        {errors.description ? (
          <p className="text-xs text-destructive">
            {errors.description.message}
          </p>
        ) : null}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onGenerateDescription}
            disabled={isGenerating}
          >
            {isGenerating ? "Improving description..." : "Improve description"}
          </Button>
          <span className="text-xs text-muted-foreground">
            Generates a clearer, structured draft from your inputs.
          </span>
        </div>
        {assistantMeta ? (
          <p className="text-xs text-muted-foreground">{assistantMeta}</p>
        ) : null}
        {assistantError ? (
          <p className="text-xs text-destructive">{assistantError}</p>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label htmlFor="deadline" className="text-sm font-medium">
            Deadline
          </label>
          <input
            id="deadline"
            type="datetime-local"
            className="h-9 rounded-md border bg-background px-3 text-sm"
            {...register("deadline")}
          />
          {errors.deadline ? (
            <p className="text-xs text-destructive">
              {errors.deadline.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="difficulty" className="text-sm font-medium">
            Difficulty
          </label>
          <select
            id="difficulty"
            className="h-9 rounded-md border bg-background px-3 text-sm"
            {...register("difficulty")}
          >
            {difficultyOptions.map((difficulty) => (
              <option key={difficulty} value={difficulty}>
                {difficulty}
              </option>
            ))}
          </select>
          {errors.difficulty ? (
            <p className="text-xs text-destructive">
              {errors.difficulty.message}
            </p>
          ) : null}
        </div>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Creating..." : "Create assignment"}
      </Button>
    </form>
  );
}
