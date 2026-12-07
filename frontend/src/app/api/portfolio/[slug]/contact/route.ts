import { NextRequest, NextResponse } from 'next/server';
import { ContactSchema, isBot } from '@/lib/contact-schema';
import { HOUR_MS, rateLimit } from '@/lib/server/rate-limit';
import { insertContactMessage } from '@/lib/server/services/store.service';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,99}$/i;

/** Emails the owner through Resend when it is configured. Never throws: the message is already stored. */
async function notifyOwner(to: string, d: { name: string; email: string; message: string }, slug: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !from) return;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      // Plain text only, so nothing the visitor typed is interpreted as HTML.
      body: JSON.stringify({
        from,
        to,
        reply_to: d.email,
        subject: `New message from ${d.name.replace(/[\r\n]+/g, ' ')} on your portfolio`,
        text: `${d.message}\n\nFrom: ${d.name} <${d.email}>\nPortfolio: /p/${slug}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`Contact notification failed: Resend returned ${res.status}`);
  } catch (error) {
    // Log the kind of failure only: no addresses, no message text.
    console.error('Contact notification failed:', error instanceof Error ? error.name : 'unknown error');
  }
}

export async function POST(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    const parsed = ContactSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0] ?? 'form'), i.message]));
      return NextResponse.json({ error: 'Please check the form and try again.', fields }, { status: 400 });
    }
    // Bots that fill the hidden field get the same answer as a real send, and nothing is stored.
    if (isBot(parsed.data)) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    if (!rateLimit(`contact:${ip}:${slug.toLowerCase()}`, 5, HOUR_MS)) {
      return NextResponse.json(
        { error: 'You have sent several messages already. Please try again in an hour.' },
        { status: 429 }
      );
    }

    const { name, email, message } = parsed.data;
    const stored = await insertContactMessage(slug, { name, email, message });
    if (!stored) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }
    if (stored.owner_email) await notifyOwner(stored.owner_email, { name, email, message }, slug);

    // The owner's address is deliberately not part of any response.
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Contact message failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Your message could not be sent. Please try again later.' }, { status: 500 });
  }
}
