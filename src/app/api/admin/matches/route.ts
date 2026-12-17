import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { parseMatch } from "@/lib/match-input";
import Match from "@/models/Match";

export async function POST(req: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = parseMatch(await req.json().catch(() => ({})));
  if ("error" in parsed)
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  await connectDB();
  const match = await Match.create(parsed.data);
  await revalidateSite();
  return NextResponse.json({ id: String(match._id) }, { status: 201 });
}
