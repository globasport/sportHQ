"use client";
import { useEffect, useState } from "react";

// Formats in the visitor's time zone (after mount, so server and browser HTML match)
export default function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    setText(new Date(iso).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
  }, [iso]);
  return <time dateTime={iso}>{text}</time>;
}