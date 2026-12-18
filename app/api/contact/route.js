import { NextResponse } from 'next/server';
import { createContactMessage } from '@/lib/db';
import { contactSubmissionSchema } from '@/lib/validation';

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = contactSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0]?.message || 'Dados inválidos.';
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    // Honeypot anti-spam check
    if (parsed.data.website_hp && parsed.data.website_hp.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const saved = await createContactMessage(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        id: saved.id,
        message: 'Solicitação registada com sucesso.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Contact submission error:', err);
    return NextResponse.json(
      { error: 'Não foi possível registar a solicitação. Tente novamente.' },
      { status: 500 }
    );
  }
}
