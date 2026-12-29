"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  function handleInputChange(
    field: "username" | "email" | "password",
    value: string,
  ) {
    setFormError("");
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit() {
    if (!formData.username.trim() || !formData.email.trim() || !formData.password) {
      setFormError("Fill in your username, email, and password.");
      return;
    }
    if (formData.password.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }
    setIsLoading(true);
    setFormError("");
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setFormError(result.message || "Registration failed.");
        return;
      }

      toast.success("Account created. Please sign in.");
      router.push("/login");
    } catch {
      setFormError("Unable to reach the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className={cn("flex flex-col gap-5", className)}
      {...props}
    >
      <FieldGroup className="gap-4">
        <div className="flex flex-col gap-1.5 text-left">
          <h1 className="text-2xl font-semibold text-white tracking-tight">
            Create account
          </h1>
          <p className="text-sm text-zinc-400">
            Set up your personal workspace for storing code snippets.
          </p>
        </div>

        <Field>
          <FieldLabel htmlFor="username" className="text-zinc-200">
            Username
          </FieldLabel>
          <Input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder="Your username"
            required
            className="h-11 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
            onChange={(event) => handleInputChange("username", event.target.value)}
            value={formData.username}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email" className="text-zinc-200">
            Email
          </FieldLabel>
          <Input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            className="h-11 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
            onChange={(event) => handleInputChange("email", event.target.value)}
            value={formData.email}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password" className="text-zinc-200">
            Password
          </FieldLabel>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
              className="h-11 pr-11 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
              onChange={(event) => handleInputChange("password", event.target.value)}
              value={formData.password}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex size-9 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <FieldDescription className="text-zinc-400 text-xs">
            Minimum 8 characters.
          </FieldDescription>
        </Field>

        {formError && (
          <p
            role="alert"
            className="text-sm text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2"
          >
            {formError}
          </p>
        )}

        <Field className="pt-1">
          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 bg-[#4f46e5] hover:bg-[#4338ca] text-white w-full font-medium gap-2"
          >
            {isLoading && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Create account
          </Button>
        </Field>

        <Field>
          <FieldDescription className="px-4 text-center text-zinc-400 text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-indigo-300 hover:text-indigo-200 underline underline-offset-4"
            >
              Sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
