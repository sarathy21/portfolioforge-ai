import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import PageHeader from '@/components/app/design/PageHeader'
import { getAuthenticatedUser, requireAuthenticatedUser } from '@/lib/auth'
import { assertValidUuid } from '@/lib/server/api-auth'
import { listContactMessages, markContactMessageRead, type ContactMessageRecord } from '@/lib/server/services/store.service'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Messages' }

async function markRead(formData: FormData) {
  'use server'
  // A server action is a public endpoint: check the session again and scope the update to the owner.
  const user = await requireAuthenticatedUser()
  await markContactMessageRead(user.id, assertValidUuid(String(formData.get('id') ?? ''), 'message id'))
  revalidatePath('/dashboard/messages')
}

export default async function MessagesPage() {
  const user = await getAuthenticatedUser()
  if (!user) redirect('/login')

  let messages: ContactMessageRecord[] = []
  let failed = false
  try {
    messages = await listContactMessages(user.id)
  } catch (error) {
    // Most likely the contact_messages migration has not been applied yet.
    console.error('Could not load contact messages:', error instanceof Error ? error.message : error)
    failed = true
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Messages" subtitle="Messages visitors sent through the contact form on your published portfolios." />
      {failed ? (
        <p role="alert" className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4 text-[13px] text-[#B42318]">
          Messages could not be loaded. Please try again later.
        </p>
      ) : messages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#E7EAF0] bg-white p-10 text-center text-[13px] text-[#667085]">No messages yet.</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-xl border bg-white p-4 ${m.read_at ? 'border-[#E7EAF0]' : 'border-[#C7D2FE]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#172033]">
                    {m.name}
                    {!m.read_at && <span className="ml-2 rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold text-[#4338CA]">New</span>}
                  </p>
                  <a href={`mailto:${m.email}`} className="text-[13px] text-[#4338CA] hover:underline [overflow-wrap:anywhere]">
                    {m.email}
                  </a>
                </div>
                <p className="text-[12px] text-[#667085]">
                  <time dateTime={new Date(m.created_at).toISOString()}>
                    {new Date(m.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC
                  </time>
                  {' · '}/p/{m.portfolio_slug}
                </p>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed whitespace-pre-wrap text-[#344054] [overflow-wrap:anywhere]">{m.message}</p>
              {!m.read_at && (
                <form action={markRead} className="mt-3">
                  <input type="hidden" name="id" value={m.id} />
                  <button
                    type="submit"
                    className="rounded-md border border-[#DDE1E8] bg-white px-3 py-1.5 text-[12px] font-medium text-[#344054] hover:bg-[#F7F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
                  >
                    Mark as read<span className="sr-only"> (message from {m.name})</span>
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
