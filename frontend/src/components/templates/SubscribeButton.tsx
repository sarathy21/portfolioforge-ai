import { Button } from '@/components/ui/button'
import { PREMIUM_PRICE } from '@/lib/template-ids'

export default function SubscribeButton({ className }: { className?: string }) {
  return (
    <form method="post" action="/api/billing/checkout" className={className}>
      <Button type="submit" className="w-full">Subscribe {PREMIUM_PRICE}</Button>
    </form>
  )
}
