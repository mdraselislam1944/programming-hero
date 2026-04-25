"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod/v4";

import { signupAction } from "@/app/signup/actions";
import { Button } from "@/components/ui/button";
import { signupFormSchema } from "@/lib/form-schemas";

type SignupFormValues = z.infer<typeof signupFormSchema>;

export function SignupForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema as never),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (values: SignupFormValues) => {
    setServerError(null);
    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("email", values.email);
    formData.set("password", values.password);
    formData.set("confirmPassword", values.confirmPassword);

    startTransition(async () => {
      const result = await signupAction(undefined, formData);
      if (result?.error) {
        setServerError(result.error);
      }
      if (result?.fieldErrors?.name?.[0]) {
        setError("name", { message: result.fieldErrors.name[0] });
      }
      if (result?.fieldErrors?.email?.[0]) {
        setError("email", { message: result.fieldErrors.email[0] });
      }
      if (result?.fieldErrors?.password?.[0]) {
        setError("password", { message: result.fieldErrors.password[0] });
      }
      if (result?.fieldErrors?.confirmPassword?.[0]) {
        setError("confirmPassword", {
          message: result.fieldErrors.confirmPassword[0],
        });
      }
    });
  };

  return (
    <form
      className="grid gap-4 rounded-xl border bg-card p-6"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="grid gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Full name
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="name"
          type="text"
          placeholder="Your name"
          {...register("name")}
        />
        {errors.name ? (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="email"
          type="email"
          placeholder="name@example.com"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <input
            className="h-9 w-full rounded-md border bg-background px-3 pr-14 text-sm"
            id="password"
            type={isPasswordVisible ? "text" : "password"}
            placeholder="Minimum 8 characters"
            {...register("password")}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
            onClick={() => setIsPasswordVisible((current) => !current)}
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
          >
            {isPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password ? (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="confirmPassword" className="text-sm font-medium">
          Confirm password
        </label>
        <div className="relative">
          <input
            className="h-9 w-full rounded-md border bg-background px-3 pr-14 text-sm"
            id="confirmPassword"
            type={isConfirmPasswordVisible ? "text" : "password"}
            placeholder="Re-enter your password"
            {...register("confirmPassword")}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
            onClick={() => setIsConfirmPasswordVisible((current) => !current)}
            aria-label={
              isConfirmPasswordVisible
                ? "Hide confirm password"
                : "Show confirm password"
            }
          >
            {isConfirmPasswordVisible ? (
              <EyeOff size={16} />
            ) : (
              <Eye size={16} />
            )}
          </button>
        </div>
        {errors.confirmPassword ? (
          <p className="text-xs text-destructive">
            {errors.confirmPassword.message}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <p className="text-sm text-destructive">{serverError}</p>
      ) : null}
      <Button className="w-full" type="submit" disabled={isPending}>
        {isPending ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link className="underline" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}
