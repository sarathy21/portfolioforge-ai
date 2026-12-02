import { NextRequest, NextResponse } from 'next/server';
import { trackEvent } from '@/lib/server/services/analytics.service';

export async function POST(req: NextRequest) {
  try {
    const { portfolioId, eventType, visitorId, sessionId, path, referrer, deviceType, metadata } =
      await req.json();

    if (!portfolioId || !eventType || !visitorId || !sessionId) {
      return NextResponse.json({ error: 'Missing required analytics fields' }, { status: 400 });
    }

    const recorded = await trackEvent({
      portfolioId,
      eventType,
      visitorId,
      sessionId,
      path,
      referrer,
      deviceType,
      metadata,
    });

    return NextResponse.json({ success: true, ignored: !recorded });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    return NextResponse.json({ success: false });
  }
}
