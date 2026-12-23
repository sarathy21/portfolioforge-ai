import { NextRequest, NextResponse } from 'next/server';
import { billingEnabled, dodo, syncSubscription } from '@/lib/server/billing';

export async function POST(req: NextRequest) {
  if (!billingEnabled()) return NextResponse.json({ error: 'Payments are not set up.' }, { status: 503 });

  let event;
  try {
    event = dodo().webhooks.unwrap(await req.text(), {
      headers: {
        'webhook-id': req.headers.get('webhook-id') ?? '',
        'webhook-signature': req.headers.get('webhook-signature') ?? '',
        'webhook-timestamp': req.headers.get('webhook-timestamp') ?? '',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  try {
    if (event.type.startsWith('subscription.')) {
      await syncSubscription((event.data as { subscription_id: string }).subscription_id);
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Dodo webhook failed', error);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 }); // Dodo retries
  }
}
