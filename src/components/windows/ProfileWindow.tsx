import { useCallback, useEffect, useRef, useState } from 'react'
import { type AppBskyActorDefs, type AppBskyFeedDefs } from '@atproto/api'
import { agent } from '../../bluesky/agent'
import { useBluesky } from '../../bluesky/context'
import { PostCard } from '../PostCard'

export function ProfileWindow() {
  const { handle } = useBluesky()
  const [profile, setProfile] = useState<AppBskyActorDefs.ProfileViewDetailed | null>(null)
  const [posts, setPosts] = useState<AppBskyFeedDefs.FeedViewPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const load = useCallback(async () => {
    if (!agent.session?.did) return
    setLoading(true)
    try {
      const did = agent.session.did
      const [profRes, feedRes] = await Promise.all([
        agent.getProfile({ actor: did }),
        agent.getAuthorFeed({ actor: did, limit: 30 }),
      ])
      if (!mountedRef.current) return
      setProfile(profRes.data)
      setPosts(feedRes.data.feed)
      setError(null)
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="col" style={{ height: '100%' }}>
      {profile ? (
        <div className="row" style={{ padding: 10, alignItems: 'flex-start' }}>
          <img
            className="post-avatar"
            style={{ width: 64, height: 64 }}
            src={profile.avatar ?? undefined}
            alt=""
          />
          <div className="col" style={{ flex: 1 }}>
            <b style={{ fontSize: 14 }}>{profile.displayName || handle}</b>
            <span className="muted">@{profile.handle}</span>
            {profile.description ? <p className="post-text">{profile.description}</p> : null}
            <div className="row">
              <span><b>{profile.followersCount ?? 0}</b> followers</span>
              <span><b>{profile.followsCount ?? 0}</b> following</span>
              <span><b>{profile.postsCount ?? 0}</b> posts</span>
            </div>
            <a href={`https://bsky.app/profile/${profile.handle}`} target="_blank" rel="noreferrer">
              View on bsky.app
            </a>
          </div>
        </div>
      ) : null}
      {error ? <div className="error-text" style={{ padding: '0 8px' }}>{error}</div> : null}
      <div className="divider" style={{ margin: 0 }} />
      <b style={{ padding: '0 10px' }}>My Recent Posts</b>
      <div className="post-list" style={{ flex: 1, overflow: 'auto' }}>
        {posts.map((item, i) => (
          <PostCard key={item.post.uri + i} post={item.post} onChanged={() => void load()} />
        ))}
        {loading && posts.length === 0 ? (
          <div className="muted center" style={{ padding: 24 }}>Loading...</div>
        ) : null}
        {!loading && posts.length === 0 && !error ? (
          <div className="muted center" style={{ padding: 24 }}>No posts yet.</div>
        ) : null}
      </div>
    </div>
  )
}
