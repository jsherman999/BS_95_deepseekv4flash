import { useState } from 'react'
import {
  RichText,
  type AppBskyFeedDefs,
  type AppBskyEmbedImages,
  type AppBskyEmbedExternal,
  type AppBskyRichtextFacet,
} from '@atproto/api'
import { agent } from '../bluesky/agent'
import { IconHeart, IconRepeat } from './icons'

type PostView = AppBskyFeedDefs.PostView

interface PostRecord {
  text: string
  facets?: AppBskyRichtextFacet.Main[]
  embed?: unknown
}

function postRecord(post: PostView): PostRecord {
  const rec = post.record as Partial<PostRecord>
  return { text: rec.text ?? '', facets: rec.facets }
}

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (secs < 60) return `${secs}s`
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d`
  return new Date(iso).toLocaleDateString()
}

function RichTextContent({ text, facets }: { text: string; facets?: AppBskyRichtextFacet.Main[] }) {
  const rt = new RichText({ text, facets })
  const parts: React.ReactNode[] = []
  for (const seg of rt.segments()) {
    if (seg.isLink()) {
      parts.push(
        <a key={parts.length} href={seg.link?.uri} target="_blank" rel="noreferrer">
          {seg.text}
        </a>,
      )
    } else if (seg.isMention()) {
      parts.push(
        <a key={parts.length} href={`https://bsky.app/profile/${seg.mention?.did}`} target="_blank" rel="noreferrer">
          {seg.text}
        </a>,
      )
    } else if (seg.isTag()) {
      parts.push(
        <a key={parts.length} href={`https://bsky.app/search?q=%23${encodeURIComponent(seg.tag?.tag ?? '')}`} target="_blank" rel="noreferrer">
          {seg.text}
        </a>,
      )
    } else {
      parts.push(<span key={parts.length}>{seg.text}</span>)
    }
  }
  return <p className="post-text">{parts}</p>
}

function PostEmbed({ embed }: { embed: PostView['embed'] }) {
  if (!embed) return null
  const type = embed.$type

  if (type === 'app.bsky.embed.images#view') {
    const images = (embed as AppBskyEmbedImages.View).images ?? []
    return (
      <div className="post-images">
        {images.map((img, i) => (
          <a key={i} href={img.fullsize} target="_blank" rel="noreferrer">
            <img src={img.thumb} alt={img.alt || ''} loading="lazy" />
          </a>
        ))}
      </div>
    )
  }

  if (type === 'app.bsky.embed.external#view') {
    const ext = (embed as AppBskyEmbedExternal.View).external
    if (!ext) return null
    return (
      <a className="post-card-link" href={ext.uri} target="_blank" rel="noreferrer">
        {ext.thumb ? (
          <img className="thumb" src={ext.thumb} alt="" loading="lazy" />
        ) : null}
        <div className="t">{ext.title || ext.uri}</div>
        {ext.description ? <div className="muted">{ext.description.slice(0, 140)}</div> : null}
        <div className="u">{ext.uri}</div>
      </a>
    )
  }

  if (type === 'app.bsky.embed.record#view' || type === 'app.bsky.embed.record#viewRecord') {
    const rec = embed as { record?: { author?: { displayName?: string; handle?: string }; value?: PostRecord } }
    const inner = rec.record
    if (inner && inner.author) {
      const q = inner.value?.text?.slice(0, 120) ?? '[post]'
      return (
        <div className="post-quote">
          <b>{inner.author.displayName || inner.author.handle}</b>{' '}
          <span className="muted">@{inner.author.handle}</span>
          <div>{q}</div>
        </div>
      )
    }
  }

  return <div className="post-quote muted">[media]</div>
}

export function PostCard({ post, onChanged }: { post: PostView; onChanged?: () => void }) {
  const rec = postRecord(post)
  const [busy, setBusy] = useState(false)
  const liked = !!post.viewer?.like
  const reposted = !!post.viewer?.repost
  const profileUrl = `https://bsky.app/profile/${post.author.did}`
  const postUrl = `${profileUrl}/post/${post.uri.split('/').pop() ?? ''}`

  async function toggleLike() {
    if (busy) return
    setBusy(true)
    try {
      if (post.viewer?.like) {
        await agent.deleteLike(post.viewer.like)
      } else {
        await agent.like(post.uri, post.cid)
      }
      onChanged?.()
    } catch (err) {
      console.error(err)
    } finally {
      setBusy(false)
    }
  }

  async function toggleRepost() {
    if (busy) return
    setBusy(true)
    try {
      if (post.viewer?.repost) {
        await agent.deleteRepost(post.viewer.repost)
      } else {
        await agent.repost(post.uri, post.cid)
      }
      onChanged?.()
    } catch (err) {
      console.error(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="post-card">
      <a className="post-avatar" href={profileUrl} target="_blank" rel="noreferrer">
        {post.author.avatar ? (
          <img src={post.author.avatar} alt="" loading="lazy" />
        ) : null}
      </a>
      <div className="post-main">
        <div className="post-header">
          <span className="post-author">{post.author.displayName || post.author.handle}</span>
          <span className="post-handle">@{post.author.handle}</span>
          <span className="post-time">{timeAgo(post.indexedAt)}</span>
        </div>
        <RichTextContent text={rec.text} facets={rec.facets} />
        <PostEmbed embed={post.embed} />
        <div className="post-actions">
          <button
            type="button"
            className={`w95-btn${liked ? ' active-toggle' : ''}`}
            onClick={toggleLike}
            disabled={busy}
            title={liked ? 'Unlike' : 'Like'}
          >
            <IconHeart /> {post.likeCount ?? 0}
          </button>
          <button
            type="button"
            className={`w95-btn${reposted ? ' active-toggle' : ''}`}
            onClick={toggleRepost}
            disabled={busy}
            title={reposted ? 'Undo repost' : 'Repost'}
          >
            <IconRepeat /> {post.repostCount ?? 0}
          </button>
          <button type="button" className="w95-btn">
            {post.replyCount ?? 0} replies
          </button>
          <a className="w95-btn" style={{ textDecoration: 'none' }} href={postUrl} target="_blank" rel="noreferrer">
            open
          </a>
        </div>
      </div>
    </div>
  )
}
