"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApiAction } from "@/hooks/useApiAction";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";

export default function LoginForm() {
  const router = useRouter();
  const { busy, error, run } = useApiAction();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await run(() => fetch("/api/admin/auth/login", {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    }));
    if (res) { router.push("/admin"); router.refresh(); } // cookies were set by the server response
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Admin login</h1>
      <TextField label="Email" name="email" type="email" required autoComplete="username" />
      <TextField label="Password" name="password" type="password" required autoComplete="current-password" />
      <FormError message={error} />
      <Button disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
      <p className="text-center text-sm text-slate-600">Need an account? <Link href="/admin/signup" className="text-blue-600">Sign up</Link></p>
    </form>
  );
}
