import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/server/rate-limit';
import { trackEvent } from '@/lib/server/services/analytics.service';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Public endpoint: every stored string is bounded.
const cap = (v: unknown) => (typeof v === 'string' ? v.slice(0, 300) : undefined);

export async function POST(req: NextRequest) {
  // x-forwarded-for is set by Vercel, not by the visitor.
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (!rateLimit(`evt:${ip}`, 120, 60_000)) {
    return NextResponse.json({ error: 'Too many events' }, { status: 429 });
  }
  try {
    const { portfolioId, eventType, visitorId, sessionId, path, referrer, deviceType, metadata } =
      await req.json();

    if (!portfolioId || !eventType || !visitorId || !sessionId) {
      return NextResponse.json({ error: 'Missing required analytics fields' }, { status: 400 });
    }

    if (!UUID_RE.test(String(portfolioId))) {
      return NextResponse.json({ error: 'Invalid portfolio id' }, { status: 400 });
    }
    const small = metadata && typeof metadata === 'object' && JSON.stringify(metadata).length <= 1000;

    const recorded = await trackEvent({
      portfolioId,
      eventType,
      visitorId: String(visitorId).slice(0, 100),
      sessionId: String(sessionId).slice(0, 100),
      path: cap(path),
      referrer: cap(referrer),
      deviceType: cap(deviceType),
      metadata: small ? metadata : {},
    });

    return NextResponse.json({ success: true, ignored: !recorded });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    return NextResponse.json({ success: false });
  }
}
