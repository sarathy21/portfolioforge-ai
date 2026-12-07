'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { IMAGE_ACCEPT, MAX_IMAGE_BYTES } from '@/lib/image-upload'

// One request for the whole editor: is S3 set up on this server?
let configuredRequest: Promise<boolean> | null = null
function uploadsConfigured(): Promise<boolean> {
  configuredRequest ??= fetch('/api/uploads/image')
    .then((r) => (r.ok ? r.json() : { configured: true }))
    .then((d: { configured?: boolean }) => d.configured !== false)
    .catch(() => true) // unknown: let the upload itself report the problem
  return configuredRequest
}

interface Props {
  label: string
  /** Stored https URL, or null/undefined when there is no image. */
  value: string | null | undefined
  alt: string | null | undefined
  onChange: (url: string | null) => void
  onAltChange: (alt: string | null) => void
  hint?: string
}

/** Image picker for the editor: preview, upload, replace, remove and alt text. Reusable for any image field. */
export default function ImageUploadField({ label, value, alt, onChange, onAltChange, hint }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [configured, setConfigured] = useState(true)

  useEffect(() => {
    let live = true
    uploadsConfigured().then((ok) => live && setConfigured(ok))
    return () => {
      live = false
    }
  }, [])

  async function upload(file: File) {
    // Same rules as the server, checked first so a wrong file fails fast. The server checks the real bytes.
    if (!IMAGE_ACCEPT.split(',').includes(file.type)) return setStatus({ ok: false, text: 'Only JPEG, PNG and WebP images are allowed.' })
    if (file.size > MAX_IMAGE_BYTES) return setStatus({ ok: false, text: 'The image is larger than 4 MB. Choose a smaller file.' })
    setBusy(true)
    setStatus(null)
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/uploads/image', { method: 'POST', body })
      const data: { url?: string; error?: string; message?: string } = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) throw new Error(data.error && data.error !== 'UNAUTHORIZED' ? data.error : res.status === 401 ? 'Please sign in again.' : 'The upload failed. Please try again.')
      onChange(data.url)
      setStatus({ ok: true, text: 'Image uploaded. Save to keep it.' })
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? e.message : 'The upload failed. Please try again.' })
    } finally {
      setBusy(false)
      if (input.current) input.current.value = '' // allow picking the same file again
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-file`}>{label}</Label>
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E7EAF0] bg-[#F7F8FA] text-[#98A2B3]">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- user image on S3; no optimisation needed for a 64px preview
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            id={`${id}-file`}
            type="file"
            accept={IMAGE_ACCEPT}
            disabled={busy || !configured}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            className="sr-only peer"
          />
          <label
            htmlFor={`${id}-file`}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#DDE1E8] bg-white px-3 text-[12px] font-medium text-[#344054] hover:bg-[#F7F8FA] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#4F46E5] peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            {busy ? 'Uploading…' : value ? 'Replace' : 'Upload image'}
          </label>
          {value && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                onChange(null)
                setStatus({ ok: true, text: 'Image removed.' })
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-[#B42318] hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>
      <p className="text-[11px] text-[#667085]">{configured ? (hint ?? 'JPEG, PNG or WebP, up to 4 MB.') : 'Image uploads are not configured on this server, so a placeholder is shown instead.'}</p>
      <p role="status" aria-live="polite" className={`text-[12px] font-medium ${status?.ok === false ? 'text-[#B42318]' : 'text-[#067647]'}`}>
        {status?.text}
      </p>
      {value && (
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-alt`} className="text-[12px] text-[#344054]">
            Alt text (describes the image for screen readers)
          </Label>
          <Input id={`${id}-alt`} value={alt ?? ''} maxLength={200} onChange={(e) => onAltChange(e.target.value || null)} placeholder="e.g. Portrait of me at my desk" />
        </div>
      )}
    </div>
  )
}
