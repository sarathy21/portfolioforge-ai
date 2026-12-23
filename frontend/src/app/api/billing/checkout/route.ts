import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { billingEnabled, dodo, getBilling } from '@/lib/server/billing';

/** Plain form target: sends the signed-in user to Dodo's hosted checkout. */
export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    if (!billingEnabled()) return NextResponse.json({ error: 'Payments are not set up yet.' }, { status: 503 });

    const back = new URL('/dashboard/templates', req.nextUrl.origin);
    if ((await getBilling(user.id)).premium) return NextResponse.redirect(back, 303);

    const session = await dodo().checkoutSessions.create({
      product_cart: [{ product_id: process.env.DODO_PAYMENTS_PRODUCT_ID!, quantity: 1 }],
      customer: { email: user.email, name: user.name ?? user.email },
      metadata: { app_user_id: user.id },
      billing_currency: 'INR',
      // UPI only shows as upi_intent, for an Indian billing address.
      allowed_payment_method_types: ['upi_intent', 'credit', 'debit'],
      // Card mandates would otherwise ask the bank to authorise up to Rs 15,000.
      mandate_min_amount_inr_paise: 20900,
      return_url: `${back}?checkout=done`,
    });
    if (!session.checkout_url) throw new Error('Could not start checkout.');
    return NextResponse.redirect(session.checkout_url, 303);
  } catch (error) {
    return authErrorResponse(error, 'Could not start checkout');
  }
}
