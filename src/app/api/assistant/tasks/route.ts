import { addTask, listTasks } from '@/lib/assistant/db';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  const kind = req.nextUrl.searchParams.get('kind') as 'reminder' | 'note' | null;
  const tasks = listTasks(kind || undefined);
  return Response.json({ tasks });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { kind, text, when } = body as {
    kind: 'reminder' | 'note';
    text: string;
    when?: string | null;
  };

  if (!kind || !text || !text.trim()) {
    return Response.json({ error: 'kind and text are required' }, { status: 400 });
  }

  const task = addTask({ kind, text: text.trim(), when: when ?? null });
  return Response.json({ task }, { status: 201 });
}
