import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  RichText,
  type AppBskyFeedPost,
  type BlobRef,
} from '@atproto/api'
import { agent } from '../../bluesky/agent'

const MAX_POST = 300

interface PendingImage {
  blob: BlobRef
  preview: string
  alt: string
}

export function ComposerWindow({ onPosted }: { onPosted?: () => void }) {
  const [text, setText] = useState('')
  const [images, setImages] = useState<PendingImage[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const rt = new RichText({ text })
  const remaining = MAX_POST - rt.graphemeLength

  async function onAttach(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - images.length)
    e.target.value = ''
    for (const file of files) {
      try {
        const { data } = await agent.uploadBlob(file, {
          encoding: file.type || 'application/octet-stream',
        })
        setImages((prev) => [
          ...prev,
          {
            blob: data.blob,
            preview: URL.createObjectURL(file),
            alt: '',
          },
        ])
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err))
      }
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (busy || remaining < 0) return
    setBusy(true)
    setError(null)
    try {
      await rt.detectFacets(agent)
      const record: AppBskyFeedPost.Record = {
        $type: 'app.bsky.feed.post',
        text: rt.text,
        facets: rt.facets,
        createdAt: new Date().toISOString(),
        ...(images.length > 0
          ? {
              embed: {
                $type: 'app.bsky.embed.images' as const,
                images: images.map((img) => ({ image: img.blob, alt: img.alt })),
              },
            }
          : {}),
      }
      await agent.post(record)
      setText('')
      setImages([])
      setDone(true)
      onPosted?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="col" onSubmit={onSubmit} style={{ padding: 10 }}>
      {done ? (
        <div className="w95-panel">Post sent! Open the Timeline to see it.</div>
      ) : null}
      <textarea
        className="w95-field"
        rows={6}
        placeholder="What's new, old-timer?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_POST}
      />
      <div className="row">
        <span className={remaining < 0 ? 'error-text' : 'muted'}>{remaining} chars left</span>
        <div className="spacer" />
        <button
          type="button"
          className="w95-btn"
          onClick={() => fileRef.current?.click()}
          disabled={images.length >= 4}
        >
          Add image
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={onAttach}
        />
        <button className="w95-btn primary" type="submit" disabled={busy || remaining < 0 || (!text.trim() && images.length === 0)}>
          {busy ? 'Posting...' : 'Post'}
        </button>
      </div>
      {images.length > 0 ? (
        <div className="row" style={{ flexWrap: 'wrap' }}>
          {images.map((img, i) => (
            <div key={i} className="col" style={{ alignItems: 'center' }}>
              <img
                src={img.preview}
                alt={img.alt}
                style={{ width: 96, height: 72, objectFit: 'cover', border: '1px solid #808080' }}
              />
              <button
                type="button"
                className="w95-btn"
                onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {error ? <div className="error-text">{error}</div> : null}
    </form>
  )
}
