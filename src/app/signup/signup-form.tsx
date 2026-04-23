"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import type { SignupState } from "@/app/signup/actions";
import { signupAction } from "@/app/signup/actions";
import { Button } from "@/components/ui/button";

const initialState: SignupState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button className="w-full" type="submit" disabled={pending}>
      {pending ? "Creating account..." : "Create account"}
    </Button>
  );
}

export function SignupForm() {
  const [state, action] = useActionState(signupAction, initialState);

  return (
    <form className="grid gap-4 rounded-xl border bg-card p-6" action={action}>
      <div className="grid gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Full name
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="name"
          name="name"
          type="text"
          placeholder="Your name"
          required
        />
        {state?.fieldErrors?.name ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.name[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="email"
          name="email"
          type="email"
          placeholder="name@example.com"
          required
        />
        {state?.fieldErrors?.email ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.email[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="role" className="text-sm font-medium">
          Role
        </label>
        <select
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="role"
          name="role"
          defaultValue="STUDENT"
          required
        >
          <option value="STUDENT">Student</option>
          <option value="INSTRUCTOR">Instructor</option>
        </select>
        {state?.fieldErrors?.role ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.role[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="password"
          name="password"
          type="password"
          placeholder="Minimum 8 characters"
          required
        />
        {state?.fieldErrors?.password ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.password[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="confirmPassword" className="text-sm font-medium">
          Confirm password
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter your password"
          required
        />
        {state?.fieldErrors?.confirmPassword ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        ) : null}
      </div>

      {state?.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      <SubmitButton />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link className="underline" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}
