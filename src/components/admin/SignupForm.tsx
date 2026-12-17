"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApiAction } from "@/hooks/useApiAction";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";

export default function SignupForm() {
  const router = useRouter();
  const { busy, error, setError, run } = useApiAction();
  const [mismatch, setMismatch] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("confirm")) { setMismatch(true); setError(""); return; }
    setMismatch(false);
    const res = await run(() => fetch("/api/admin/auth/signup", {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: fd.get("name"), email: fd.get("email"), password: fd.get("password"), code: fd.get("code") }),
    }));
    if (res) { router.push("/admin"); router.refresh(); }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Create admin account</h1>
      <TextField label="Name" name="name" autoComplete="name" />
      <TextField label="Email" name="email" type="email" required autoComplete="username" />
      <TextField label="Password" name="password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters" />
      <TextField label="Confirm password" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
      <TextField label="Sign-up code" name="code" type="password" autoComplete="off" hint="Required if the site owner set ADMIN_SIGNUP_CODE" />
      <FormError message={mismatch ? "Passwords do not match" : error} />
      <Button disabled={busy} className="w-full">{busy ? "Creating account…" : "Sign up"}</Button>
      <p className="text-center text-sm text-slate-600">Already an admin? <Link href="/admin/login" className="text-blue-600">Sign in</Link></p>
    </form>
  );
}
