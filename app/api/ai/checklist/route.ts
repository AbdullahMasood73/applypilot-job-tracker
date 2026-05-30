import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { createActivityLog } from "@/lib/activity";

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "AI checklist is not enabled." }, { status: 400 });
  }
  const { supabase, user } = await requireUser();
  const body = (await request.json()) as { company?: string; title?: string; notes?: string | null; status?: string; applicationId?: string };
  if (!body.company || !body.title || !body.applicationId) {
    return NextResponse.json({ error: "Missing application context." }, { status: 400 });
  }

  const prompt = `Create a concise preparation checklist for this job application.
Company: ${body.company}
Title: ${body.title}
Status: ${body.status}
Notes: ${body.notes ?? "No notes"}

Return 5-8 tasks grouped under research, practice, and prepare.`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You write practical, student-friendly interview preparation checklists." },
        { role: "user", content: prompt }
      ],
      temperature: 0.4
    })
  });

  if (!response.ok) {
    return NextResponse.json({ error: "OpenAI request failed." }, { status: 502 });
  }
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const checklist = data.choices?.[0]?.message?.content ?? "";
  await createActivityLog(supabase, { userId: user.id, applicationId: body.applicationId, action: "AI checklist generated", metadata: { checklist } });
  return NextResponse.json({ checklist });
}
