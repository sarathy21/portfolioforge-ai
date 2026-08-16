import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import VisualEditor from '@/components/editor/VisualEditor'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Portfolio } from '@/types/portfolio'

export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch portfolio by id
  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-sm text-center">
          <h2 className="text-2xl font-bold mb-4">No portfolio yet</h2>
          <p className="text-gray-600 mb-8">You need to upload and analyze your resume first.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <VisualEditor initialPortfolio={portfolio as unknown as Portfolio} />
  )
}
