import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { parseAd } from "@/lib/ad-input";
import Ad from "@/models/Ad";

export async function POST(req: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = parseAd(await req.json().catch(() => ({})));
  if ("error" in parsed)
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  await connectDB();
  const ad = await Ad.create(parsed.data);
  await revalidateSite();
  return NextResponse.json({ id: String(ad._id) }, { status: 201 });
}
