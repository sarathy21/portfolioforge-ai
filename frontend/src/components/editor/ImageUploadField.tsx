'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { IMAGE_ACCEPT, MAX_IMAGE_BYTES, MAX_IMAGE_LABEL, TOO_LARGE, WRONG_TYPE } from '@/lib/image-upload'

// One request for the whole editor: is storage set up on this server?
let configuredRequest: Promise<boolean> | null = null
function uploadsConfigured(): Promise<boolean> {
  configuredRequest ??= fetch('/api/uploads/image')
    .then((r) => (r.ok ? r.json() : { configured: true }))
    .then((d: { configured?: boolean }) => d.configured !== false)
    .catch(() => true) // unknown: let the upload itself report the problem
  return configuredRequest
}

/** POST with upload progress (fetch cannot report it). Resolves with the stored path or rejects with a safe message. */
function send(file: File, onProgress: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const body = new FormData()
    body.append('file', file)
    xhr.open('POST', '/api/uploads/image')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onerror = () => reject(new Error('The upload failed. Check your connection and try again.'))
    xhr.onload = () => {
      const data: { url?: string; error?: string } | null = xhr.response
      if (xhr.status >= 200 && xhr.status < 300 && data?.url) return resolve(data.url)
      // The server only ever sends messages that are safe to show. 413 can also come from the host, with no JSON.
      reject(new Error(data?.error ?? (xhr.status === 413 ? TOO_LARGE : 'The upload failed. Please try again.')))
    }
    xhr.send(body)
  })
}

const MAX_SIDE = 2000
/**
 * Shrinks a photo in the browser before upload: at most 2000px on the long side, saved as WebP.
 * A phone photo goes from several MB to a few hundred KB, so the upload takes seconds, not half a minute.
 * Returns the original file when it is already small, cannot be decoded, or would not get smaller.
 */
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size < 512 * 1024) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.85))
    // Browsers without WebP encoding hand back a PNG; only keep the result when it is a smaller WebP.
    return blob && blob.type === 'image/webp' && blob.size < file.size ? new File([blob], file.name, { type: blob.type }) : file
  } catch {
    return file // not a decodable image: the type check or the server will say so
  }
}

const formatSize =(bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)
const BUTTON =
  'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-50'

interface Props {
  label: string
  /** Stored image path, or null/undefined when there is no image. */
  value: string | null | undefined
  alt: string | null | undefined
  onChange: (url: string | null) => void
  onAltChange: (alt: string | null) => void
  hint?: string
}

/** Image picker for the editor: drop zone, preview, upload progress, replace, remove and alt text. */
export default function ImageUploadField({ label, value, alt, onChange, onAltChange, hint }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<number | null>(null) // null = idle
  const [dragging, setDragging] = useState(false)
  const [fileInfo, setFileInfo] = useState<string | null>(null)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [configured, setConfigured] = useState(true)
  const busy = progress !== null
  const disabled = busy || !configured

  useEffect(() => {
    let live = true
    uploadsConfigured().then((ok) => live && setConfigured(ok))
    return () => {
      live = false
    }
  }, [])

  async function upload(picked: File | undefined) {
    if (!picked || disabled) return
    setFileInfo(`${picked.name} · ${formatSize(picked.size)}`)
    // Same rules as the server, checked first so a wrong file fails fast. The server checks the real bytes.
    if (!IMAGE_ACCEPT.split(',').includes(picked.type)) return setStatus({ ok: false, text: WRONG_TYPE })
    setProgress(0)
    setStatus(null)
    try {
      const file = await shrink(picked)
      if (file !== picked) setFileInfo(`${picked.name} · ${formatSize(picked.size)}, sent as ${formatSize(file.size)}`)
      // The limit applies to what is sent, so a large photo that shrinks under it is accepted.
      if (file.size > MAX_IMAGE_BYTES) return setStatus({ ok: false, text: TOO_LARGE })
      onChange(await send(file, setProgress))
      setStatus({ ok: true, text: 'Image uploaded. Save to keep it.' })
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? e.message : 'The upload failed. Please try again.' })
    } finally {
      setProgress(null)
      if (input.current) input.current.value = '' // allow picking the same file again
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-file`}>{label}</Label>
      <input
        ref={input}
        id={`${id}-file`}
        type="file"
        accept={IMAGE_ACCEPT}
        disabled={disabled}
        aria-describedby={`${id}-hint`}
        onChange={(e) => upload(e.target.files?.[0])}
        className="peer sr-only"
      />
      {/* The label is the drop zone and the click target for the hidden file input above. */}
      <label
        htmlFor={`${id}-file`}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          upload(e.dataTransfer.files?.[0])
        }}
        className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#4F46E5] ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:border-[#4F46E5] hover:bg-[#EEF2FF]'
        } ${dragging ? 'border-[#4F46E5] bg-[#EEF2FF]' : value ? 'border-transparent bg-[#F2F4F7]' : 'border-[#D0D5DD] bg-[#F9FAFB]'}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- served by /api/images; a preview needs no optimisation
          <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-1.5 px-4 text-[#667085]">
            <ImagePlus className="h-6 w-6 text-[#98A2B3]" aria-hidden="true" />
            <span className="text-[13px] font-medium text-[#344054]">Drop an image here, or click to choose</span>
            <span className="text-[11px]">JPEG, PNG or WebP, up to {MAX_IMAGE_LABEL}</span>
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 text-[13px] font-medium text-[#344054]">
            <Loader2 className="h-5 w-5 animate-spin text-[#4F46E5] motion-reduce:animate-none" aria-hidden="true" />
            Uploading… {progress}%
            <span className="h-1.5 w-2/3 overflow-hidden rounded-full bg-[#E4E7EC]" aria-hidden="true">
              <span className="block h-full rounded-full bg-[#4F46E5] transition-[width]" style={{ width: `${progress}%` }} />
            </span>
          </span>
        )}
      </label>

      {value && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={disabled} onClick={() => input.current?.click()} className={`${BUTTON} border-[#D0D5DD] bg-white text-[#344054] hover:bg-[#F9FAFB]`}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Replace<span className="sr-only"> {label}</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              onChange(null)
              setFileInfo(null)
              setStatus({ ok: true, text: 'Image removed. Save to keep the change.' })
            }}
            className={`${BUTTON} border-transparent text-[#B42318] hover:bg-[#FEF3F2]`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove<span className="sr-only"> {label}</span>
          </button>
        </div>
      )}

      <p id={`${id}-hint`} className="text-[11px] leading-relaxed text-[#667085]">
        {configured ? (fileInfo ?? hint ?? `JPEG, PNG or WebP, up to ${MAX_IMAGE_LABEL}.`) : "Image uploads aren't configured on this server, so a placeholder is shown instead."}
      </p>
      {/* Always in the page so screen readers announce changes. */}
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
