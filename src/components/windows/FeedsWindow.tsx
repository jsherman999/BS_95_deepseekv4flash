import { useCallback, useEffect, useRef, useState } from 'react'
import { type AppBskyFeedDefs } from '@atproto/api'
import { agent } from '../../bluesky/agent'
import { PostCard } from '../PostCard'

interface FeedEntry {
  view: AppBskyFeedDefs.GeneratorView
}

export function FeedsWindow() {
  const [feeds, setFeeds] = useState<FeedEntry[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [posts, setPosts] = useState<AppBskyFeedDefs.FeedViewPost[]>([])
  const [cursor, setCursor] = useState<string | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const loadFeed = useCallback(
    async (uri: string, cursorArg?: string) => {
      setLoading(true)
      setError(null)
      try {
        const { data } = await agent.app.bsky.feed.getFeed({
          feed: uri,
          limit: 30,
          cursor: cursorArg,
        })
        if (!mountedRef.current) return
        setPosts(data.feed)
        setCursor(data.cursor)
      } catch (err) {
        if (mountedRef.current) {
          setError(err instanceof Error ? err.message : String(err))
        }
      } finally {
        if (mountedRef.current) setLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    let cancelled = false
    async function loadFeedsList() {
      setLoading(true)
      setError(null)
      try {
        const prefs = await agent.getPreferences()
        const saved = prefs.savedFeeds.filter((f) => f.type === 'feed')
        let list: AppBskyFeedDefs.GeneratorView[] = []
        if (saved.length > 0) {
          const { data } = await agent.app.bsky.feed.getFeedGenerators({
            feeds: saved.map((f) => f.value),
          })
          list = data.feeds
        }
        if (cancelled) return
        const entries = list.map((view) => ({ view }))
        setFeeds(entries)
        if (entries.length > 0) {
          setSelected(entries[0].view.uri)
        } else {
          setSelected(null)
          setPosts([])
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void loadFeedsList()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (selected) {
      setPosts([])
      setCursor(undefined)
      void loadFeed(selected)
    }
  }, [selected, refreshKey, loadFeed])

  function onSelect(uri: string) {
    if (uri !== selected) setSelected(uri)
    else setRefreshKey((k) => k + 1)
  }

  const current = feeds.find((f) => f.view.uri === selected)

  return (
    <div
      className="row"
      style={{ height: '100%', alignItems: 'stretch', gap: 0 }}
    >
      <div
        className="col"
        style={{
          width: 190,
          flexShrink: 0,
          padding: 6,
          borderRight: '1px solid #808080',
          overflow: 'auto',
        }}
      >
        <b className="muted" style={{ fontSize: 10, textTransform: 'uppercase' }}>
          My Feeds
        </b>
        {feeds.length === 0 && !loading ? (
          <span className="muted">No saved feeds found.</span>
        ) : null}
        {feeds.map(({ view }) => (
          <button
            key={view.uri}
            type="button"
            className={`w95-btn${selected === view.uri ? ' active-toggle' : ''}`}
            style={{
              textAlign: 'left',
              justifyContent: 'flex-start',
              width: '100%',
              display: 'flex',
              gap: 6,
              alignItems: 'center',
              overflow: 'hidden',
            }}
            onClick={() => onSelect(view.uri)}
          >
            {view.avatar ? (
              <img
                src={view.avatar}
                alt=""
                style={{ width: 20, height: 20, objectFit: 'cover' }}
              />
            ) : null}
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {view.displayName || view.uri}
            </span>
          </button>
        ))}
      </div>
      <div className="col" style={{ flex: 1, minWidth: 0 }}>
        <div className="row" style={{ padding: '6px 8px 0' }}>
          <b
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {current?.view.displayName ?? 'Feed'}
          </b>
          <div className="spacer" />
          {selected ? (
            <button
              className="w95-btn"
              onClick={() => onSelect(selected)}
              disabled={loading}
            >
              Refresh
            </button>
          ) : null}
        </div>
        {error ? (
          <div className="error-text" style={{ padding: '0 8px' }}>
            {error}
          </div>
        ) : null}
        <div className="post-list" style={{ flex: 1, overflow: 'auto' }}>
          {posts.map((item) => (
            <PostCard
              key={item.post.uri}
              post={item.post}
              onChanged={() => selected && onSelect(selected)}
            />
          ))}
          {posts.length === 0 && !loading ? (
            <div className="muted center" style={{ padding: 24 }}>
              No posts in this feed.
            </div>
          ) : null}
          {loading && posts.length === 0 ? (
            <div className="muted center" style={{ padding: 24 }}>
              Loading...
            </div>
          ) : null}
        </div>
        <div className="row" style={{ padding: '0 8px 6px' }}>
          <div className="spacer" />
          {cursor ? (
            <button
              className="w95-btn"
              onClick={() => selected && void loadFeed(selected, cursor)}
              disabled={loading}
            >
              Load more
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
