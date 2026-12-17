import type { Metadata } from "next";
import SignupForm from "@/components/admin/SignupForm";

export const metadata: Metadata = { title: "Admin sign up", robots: { index: false, follow: false } };

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <SignupForm />
    </div>
  );
}
