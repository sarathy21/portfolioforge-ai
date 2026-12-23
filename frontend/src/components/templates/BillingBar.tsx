import { getAuthenticatedUser } from '@/lib/auth'
import { billingEnabled, getBilling } from '@/lib/server/billing'
import { PREMIUM_PRICE } from '@/lib/template-ids'
import { buttonVariants } from '@/components/ui/button'

export default async function BillingBar({ justPaid = false }: { justPaid?: boolean }) {
  if (!billingEnabled()) return null
  const user = await getAuthenticatedUser()
  if (!user) return null
  const { premium, customerId } = await getBilling(user.id)

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E7EAF0] bg-white p-4">
      <p role="status" className="mr-auto text-[13px] text-[#475467]">
        {premium
          ? 'Premium is active. You can use every template.'
          : justPaid
            ? 'Payment received. Premium can take a minute to switch on: reload this page.'
            : `Premium templates: preview free, ${PREMIUM_PRICE} to use. Pay by UPI or card.`}
      </p>
      {customerId && (
        <form method="post" action="/api/billing/portal">
          <button type="submit" className={buttonVariants({ variant: 'outline' })}>Manage billing</button>
        </form>
      )}
      {!premium && (
        <form method="post" action="/api/billing/checkout">
          <button type="submit" className={buttonVariants()}>Subscribe {PREMIUM_PRICE}</button>
        </form>
      )}
    </div>
  )
}
