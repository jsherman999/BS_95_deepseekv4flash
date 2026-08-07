import { useCallback, useEffect, useRef, useState } from 'react'
import { type AppBskyFeedDefs } from '@atproto/api'
import { agent } from '../../bluesky/agent'
import { PostCard } from '../PostCard'

export function TimelineWindow() {
  const [posts, setPosts] = useState<AppBskyFeedDefs.FeedViewPost[]>([])
  const [cursor, setCursor] = useState<string | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const load = useCallback(async (reset: boolean) => {
    setLoading(true)
    try {
      const { data } = await agent.getTimeline({
        limit: 30,
        cursor: reset ? undefined : cursor,
      })
      if (!mountedRef.current) return
      setPosts((prev) => (reset ? data.feed : [...prev, ...data.feed]))
      setCursor(data.cursor)
      setError(null)
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [cursor])

  useEffect(() => {
    void load(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="col" style={{ height: '100%' }}>
      <div className="row" style={{ padding: '6px 8px 0' }}>
        <b>Home Timeline</b>
        <div className="spacer" />
        <button className="w95-btn" onClick={() => void load(true)} disabled={loading}>
          Refresh
        </button>
      </div>
      {error ? <div className="error-text" style={{ padding: '0 8px' }}>{error}</div> : null}
      <div className="post-list" style={{ flex: 1, overflow: 'auto' }}>
        {posts.map((item, i) => (
          <PostCard key={item.post.uri + i} post={item.post} onChanged={() => void load(true)} />
        ))}
        {posts.length === 0 && !loading && !error ? (
          <div className="muted center" style={{ padding: 24 }}>
            No posts found.
          </div>
        ) : null}
        {loading && posts.length === 0 ? (
          <div className="muted center" style={{ padding: 24 }}>Loading...</div>
        ) : null}
      </div>
      <div className="row" style={{ padding: '0 8px 6px' }}>
        <div className="spacer" />
        {cursor ? (
          <button className="w95-btn" onClick={() => void load(false)} disabled={loading}>
            Load more
          </button>
        ) : null}
      </div>
    </div>
  )
}
