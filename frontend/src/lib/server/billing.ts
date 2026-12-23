import DodoPayments from 'dodopayments';
import { query } from '@/lib/server/db/client';
import { PREMIUM_TEMPLATE_IDS, normalizeTemplateId } from '@/lib/template-ids';

// shortcut: with no Dodo keys every template is free, so deploying before setup changes nothing.
export const billingEnabled = () =>
  Boolean(process.env.DODO_PAYMENTS_API_KEY && process.env.DODO_PAYMENTS_WEBHOOK_KEY && process.env.DODO_PAYMENTS_PRODUCT_ID);

export function dodo() {
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY,
    webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
    environment: process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' ? 'live_mode' : 'test_mode',
  });
}

export function grantsAccess(
  sub: { status: string; cancel_at_period_end: boolean; next_billing_date: string | Date | null },
  now = new Date()
) {
  if (sub.status === 'active' || sub.status === 'past_due') return true;
  // Cancelled "at period end" keeps what was already paid for.
  return sub.status === 'cancelled' && sub.cancel_at_period_end && !!sub.next_billing_date && new Date(sub.next_billing_date) > now;
}

async function userSubscriptions(userId: string) {
  const { rows } = await query<{ customer_id: string; status: string; cancel_at_period_end: boolean; next_billing_date: Date | null }>(
    'SELECT customer_id, status, cancel_at_period_end, next_billing_date FROM subscriptions WHERE user_id = $1 ORDER BY updated_at DESC',
    [userId]
  );
  return rows;
}

export async function getBilling(userId: string) {
  const rows = await userSubscriptions(userId);
  return { premium: rows.some((r) => grantsAccess(r)), customerId: rows[0]?.customer_id ?? null };
}

/** True when this user may not use this template. `freeTemplate` is the one a portfolio keeps for free. */
export async function isTemplateLocked(userId: string, template: unknown, freeTemplate?: string | null) {
  const id = normalizeTemplateId(template);
  if (!billingEnabled() || id === freeTemplate || !PREMIUM_TEMPLATE_IDS.includes(id)) return false;
  return !(await getBilling(userId)).premium;
}

/** Premium templates this user cannot pick yet; drives the lock labels in the dashboard. */
export async function lockedTemplates(userId: string): Promise<readonly string[]> {
  if (!billingEnabled() || (await getBilling(userId)).premium) return [];
  return PREMIUM_TEMPLATE_IDS;
}

/** Stores what Dodo says now, so repeated or out-of-order webhooks end in the same state. */
export async function syncSubscription(subscriptionId: string) {
  const sub = await dodo().subscriptions.retrieve(subscriptionId);
  const userId = sub.metadata?.app_user_id;
  if (!userId || sub.product_id !== process.env.DODO_PAYMENTS_PRODUCT_ID) return;
  await query(
    `INSERT INTO subscriptions (subscription_id, user_id, customer_id, status, cancel_at_period_end, next_billing_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (subscription_id) DO UPDATE
     SET status = $4, cancel_at_period_end = $5, next_billing_date = $6, updated_at = now()`,
    [sub.subscription_id, userId, sub.customer.customer_id, sub.status, sub.cancel_at_next_billing_date, sub.next_billing_date ?? null]
  );
}
