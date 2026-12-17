"use client";
import { useEffect, useState } from "react";

// Rendered in the browser so the date is always today's date, even on cached pages.
export default function TopDate() {
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" }));
  }, []);
  return <span className="min-w-[11rem] whitespace-nowrap" suppressHydrationWarning>{date || "\u00A0"}</span>;
}
