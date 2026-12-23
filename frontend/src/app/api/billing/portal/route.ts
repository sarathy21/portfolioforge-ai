import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { billingEnabled, dodo, getBilling } from '@/lib/server/billing';

/** Dodo's customer portal: cancel, change card, see invoices. */
export async function POST() {
  try {
    const user = await requireAuthenticatedUser();
    const customerId = billingEnabled() ? (await getBilling(user.id)).customerId : null;
    if (!customerId) return NextResponse.json({ error: 'No subscription found.' }, { status: 404 });
    const { link } = await dodo().customers.customerPortal.create(customerId);
    return NextResponse.redirect(link, 303);
  } catch (error) {
    return authErrorResponse(error, 'Could not open billing');
  }
}
