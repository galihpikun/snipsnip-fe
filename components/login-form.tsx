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
import Cookies from "js-cookie";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  function resetForm() {
    setFormData({
      email: "",
      password: "",
    });
  }

  function handleInputChanges({
    name,
    value,
  }: {
    name: string;
    value: string;
  }) {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }

  async function handleSubmit() {
    if (!formData.email || !formData.password) {
      toast.error("Please Fill in All The Fields", {
        position: "top-center",
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Login failed", {
          position: "top-center",
        });
        return;
      }

      toast.success("Berhasil Login Akun!", {
        position: "top-center",
      });

      resetForm();

      Cookies.set("token", data.token, { expires: 1 });
      router.push("/dashboard");
    } catch {
      toast.error("Failed to login, Please try again!", {
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back</h1>
          <p className="text-sm text-zinc-400">
            Enter your email below to login to your account
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email" className="text-zinc-300">
            Email
          </FieldLabel>
          <Input
            id="email"
            type="email"
            name="email"
            placeholder="m@example.com"
            required
            className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 placeholder:text-zinc-500 focus-visible:ring-indigo-500"
            onChange={(e) => handleInputChanges(e.target)}
            value={formData.email}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password" className="text-zinc-300">
            Password
          </FieldLabel>
          <Input
            id="password"
            type="password"
            name="password"
            required
            className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 placeholder:text-zinc-500 focus-visible:ring-indigo-500"
            onChange={(e) => handleInputChanges(e.target)}
            value={formData.password}
          />
        </Field>
        <Field>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-[#6366f1] hover:bg-[#4f46e5] text-white w-full py-2.5 font-medium shadow-lg shadow-indigo-500/10 cursor-pointer"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Login
          </Button>
        </Field>
        <Field>
          <FieldDescription className="text-center text-zinc-400 text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
            >
              Sign up
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
