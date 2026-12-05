'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity, ArrowDownUp, Bell, Bookmark, ChevronDown, Compass, Gamepad2, Hash,
  Heart, Home, ImagePlus, Languages, MessageCircle, MoreHorizontal, Plus,
  Search, Send, Settings2, Shield, Sparkles, Swords, Users, X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

type FeedPost = {
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  profiles: { username: string; display_name: string | null; avatar_url: string | null } | null;
  likes: { user_id: string }[];
};

const navItems = [
  { label: 'Home', icon: Home, active: true },
  { label: 'Explore', icon: Compass },
  { label: 'Games', icon: Gamepad2 },
  { label: 'Communities', icon: Users },
  { label: 'Teams', icon: Swords },
  { label: 'Tournaments', icon: Activity },
];

const timeAgo = (value: string) => {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
};

export default function HomePage() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [feed, setFeed] = useState('For you');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [message, setMessage] = useState('');
  const [arabic, setArabic] = useState(false);

  const loadFeed = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    const [{ data: authData }, { data, error }] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from('posts').select('id, content, created_at, author_id, profiles!posts_author_id_fkey(username, display_name, avatar_url), likes(user_id)').order('created_at', { ascending: false }).limit(20),
    ]);
    setUserId(authData.user?.id ?? null);
    if (error) setMessage('Could not load the feed. Check that the database migration has been applied.');
    else setPosts((data ?? []) as unknown as FeedPost[]);
    setLoading(false);
  }, []);

  useEffect(() => { void loadFeed(); }, [loadFeed]);

  async function publishPost() {
    if (!supabase || !userId || !draft.trim() || posting) return;
    setPosting(true); setMessage('');
    const { error } = await supabase.from('posts').insert({ author_id: userId, content: draft.trim() });
    if (error) setMessage(error.message);
    else { setDraft(''); await loadFeed(); }
    setPosting(false);
  }

  async function toggleLike(post: FeedPost) {
    if (!supabase || !userId) { setMessage('Sign in to like posts.'); return; }
    const liked = post.likes?.some((like) => like.user_id === userId);
    const result = liked
      ? await supabase.from('likes').delete().eq('post_id', post.id).eq('user_id', userId)
      : await supabase.from('likes').insert({ post_id: post.id, user_id: userId });
    if (result.error) setMessage(result.error.message);
    else setPosts((current) => current.map((item) => item.id === post.id
      ? { ...item, likes: liked ? item.likes.filter((like) => like.user_id !== userId) : [...(item.likes ?? []), { user_id: userId }] }
      : item));
  }

  const t = (english: string, arabicText: string) => arabic ? arabicText : english;

  return (
    <main className={arabic ? 'app-shell rtl' : 'app-shell'} dir={arabic ? 'rtl' : 'ltr'}>
      <aside className="left-rail">
        <a className="brand" href="#home" aria-label="GameHub home"><span className="brand-mark"><Gamepad2 size={23} /></span><span>GAME<span>HUB</span></span></a>
        <div className="rail-label">MENU</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon, active }) => <button key={label} className={`nav-item ${active ? 'selected' : ''}`} onClick={() => setMessage(`${label} is coming in the next build batch.`)}><Icon size={18}/><span>{label}</span>{label === 'Tournaments' && <span className="nav-dot"/>}</button>)}
        </nav>
        <div className="rail-label communities-label">YOUR COMMUNITIES <button aria-label="Add community" onClick={() => setMessage('Community creation arrives in batch 3.')}><Plus size={15}/></button></div>
        <button className="community-link" onClick={() => setMessage('Community pages arrive in batch 3.')}><span className="community-icon cyan">V</span><span>Valorant</span><i className="online-dot"/></button>
        <button className="community-link" onClick={() => setMessage('Community pages arrive in batch 3.')}><span className="community-icon violet">E</span><span>Elden Ring</span></button>
        <button className="community-link" onClick={() => setMessage('Community pages arrive in batch 3.')}><span className="community-icon orange">A</span><span>Apex Legends</span></button>
        <button className="discover-link" onClick={() => setMessage('Community discovery arrives in batch 3.')}><Plus size={15}/> Discover communities</button>
        <div className="rail-bottom"><button className="nav-item" onClick={() => setMessage('Settings are part of batch 5.')}><Settings2 size={18}/><span>Settings</span></button><button className="nav-item" onClick={() => setMessage('Moderation tools arrive in batch 5.')}><Shield size={18}/><span>Safety & moderation</span></button></div>
      </aside>

      <section className="main-column" id="home">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark"><Gamepad2 size={20}/></span>GAME<span>HUB</span></div><div className="search-box"><Search size={17}/><input aria-label="Search GameHub" placeholder="Search games, players, communities..." onKeyDown={(e) => e.key === 'Enter' && setMessage('Global search is coming in batch 3.')}/><kbd>⌘ K</kbd></div><div className="top-actions"><button className="icon-button language-button" title="Switch language" onClick={() => setArabic(!arabic)}><Languages size={18}/><span>{arabic ? 'عربي' : 'EN'}</span></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setMessage('Notifications arrive in batch 4.')}><Bell size={19}/><i/></button><button className="avatar avatar-small" aria-label="Profile">G</button></div></header>
        <div className="feed-wrap">
          <div className="welcome-row"><div><div className="eyebrow"><span className="pulse"/> THE NETWORK IS LIVE</div><h1>{t('Your world, in play.', 'عالمك، عالم الألعاب.')}</h1><p>{t('Find your people. Share the moments. Play more.', 'اعثر على أصدقائك. شارك لحظاتك. العب أكثر.')}</p></div><button className="outline-button" onClick={() => setMessage('Game discovery is coming in batch 3.')}><Compass size={16}/> Explore games</button></div>
          <div className="feed-tabs" role="tablist" aria-label="Feed filter">{['For you', 'Following', 'Trending', 'Latest'].map((tab) => <button key={tab} role="tab" aria-selected={feed === tab} className={feed === tab ? 'tab-active' : ''} onClick={() => { setFeed(tab); if (tab !== 'Latest') setMessage(`${tab} ranking will be enabled as social graph features ship.`); }}>{tab}{tab === 'Trending' && <Sparkles size={13}/>}</button>)}<button className="filter-button" aria-label="Feed settings"><ArrowDownUp size={15}/></button></div>

          {!isSupabaseConfigured && <div className="setup-banner"><div className="setup-icon"><Settings2 size={19}/></div><div><strong>Connect your world</strong><p>Add your Supabase URL and publishable key, then apply the included migration to turn on accounts and the live community feed.</p></div><a href="/README.md" onClick={(e) => { e.preventDefault(); setMessage('See README.md for Supabase setup instructions.'); }}>Setup guide <span>↗</span></a></div>}
          {message && <div className="notice" role="status">{message}<button aria-label="Dismiss" onClick={() => setMessage('')}><X size={15}/></button></div>}

          <section className="composer card"><div className="composer-top"><div className="avatar">{userId ? 'G' : '?'}</div><textarea aria-label="Create a post" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={userId ? 'What’s happening in your gaming world?' : 'Sign in to share what you’re playing...'} maxLength={2000} disabled={!userId}/></div><div className="composer-footer"><div className="composer-tools"><button onClick={() => setMessage('Media uploads are part of batch 2.')}><ImagePlus size={17}/><span>Media</span></button><button onClick={() => setMessage('Game tagging arrives with game discovery in batch 3.')}><Gamepad2 size={17}/><span>Tag a game</span></button></div><div className="compose-submit"><span>{draft.length}/2000</span><button className="primary-button" onClick={() => void publishPost()} disabled={!userId || !draft.trim() || posting}>{posting ? 'Posting…' : 'Post'}<Send size={14}/></button></div></div></section>

          <div className="section-heading"><h2>Community feed</h2><button onClick={() => void loadFeed()}><Activity size={14}/> Live updates</button></div>
          {loading ? <div className="loading-card card"><span className="spinner"/>Loading the community feed…</div> : posts.length === 0 ? <div className="empty-card card"><div className="empty-icon"><MessageCircle size={23}/></div><h3>{isSupabaseConfigured ? 'Your feed starts here' : 'A new kind of gaming community'}</h3><p>{isSupabaseConfigured ? 'No posts yet. Once players join the conversation, their posts will show up here.' : 'The feed connects to your own Supabase database. Configure it to start building a real community—no sample posts, just real players.'}</p><button className="text-action" onClick={() => setMessage(isSupabaseConfigured ? 'Invite a friend to create the first post.' : 'Follow README setup steps, then refresh this page.')}>{isSupabaseConfigured ? 'Invite your squad' : 'How to get started'} <span>→</span></button></div> : posts.map((post) => {
            const profile = post.profiles;
            const liked = Boolean(userId && post.likes?.some((like) => like.user_id === userId));
            return <article className="post-card card" key={post.id}><div className="post-head"><div className="avatar">{profile?.display_name?.[0]?.toUpperCase() ?? profile?.username?.[0]?.toUpperCase() ?? 'G'}</div><div className="post-author"><strong>{profile?.display_name || profile?.username || 'Player'}</strong><span>@{profile?.username ?? 'gamer'} · {timeAgo(post.created_at)}</span></div><button className="more-button" aria-label="More post actions"><MoreHorizontal size={19}/></button></div><p className="post-content">{post.content}</p><div className="post-actions"><button className={liked ? 'liked' : ''} onClick={() => void toggleLike(post)}><Heart size={17} fill={liked ? 'currentColor' : 'none'}/><span>{post.likes?.length ?? 0}</span></button><button onClick={() => setMessage('Comments are coming in batch 2.')}><MessageCircle size={17}/><span>Reply</span></button><button onClick={() => setMessage('Sharing arrives in batch 2.')}><Send size={16}/><span>Share</span></button><button className="save-action" onClick={() => setMessage('Bookmarks arrive in batch 2.')} aria-label="Bookmark"><Bookmark size={17}/></button></div></article>;
          })}
          <footer className="feed-footer"><span>GAMEHUB</span><span>Built for the love of the game.</span><button onClick={() => setArabic(!arabic)}><Languages size={14}/> {arabic ? 'English' : 'العربية'}</button></footer>
        </div>
      </section>

      <aside className="right-rail"><div className="rail-card welcome-card"><div className="welcome-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><Gamepad2 size={36}/><span className="art-spark">✦</span></div><span className="eyebrow">WELCOME TO THE SQUAD</span><h3>Play together.<br/>Go further.</h3><p>Your next great party, game, or friendship starts with a connection.</p><button className="primary-button full-button" onClick={() => setMessage('Registration and sign-in are the focus of batch 2.')}>Join GameHub <ChevronDown size={15}/></button></div>
        <div className="rail-card trending-card"><div className="rail-card-title"><h3><Sparkles size={15}/> Trending games</h3><button onClick={() => setMessage('Game discovery arrives in batch 3.')}>See all</button></div><div className="trend-item"><div className="game-cover cover-valorant">V</div><div><strong>VALORANT</strong><span>FPS · Tactical</span></div><span className="trend-rank">#1</span></div><div className="trend-item"><div className="game-cover cover-elden">E</div><div><strong>Elden Ring</strong><span>RPG · Adventure</span></div><span className="trend-rank">#2</span></div><div className="trend-item"><div className="game-cover cover-apex">A</div><div><strong>Apex Legends</strong><span>Battle Royale</span></div><span className="trend-rank">#3</span></div><button className="discover-games" onClick={() => setMessage('Game discovery arrives in batch 3.')}><Compass size={15}/> Discover games <span>→</span></button></div>
        <div className="rail-card squad-card"><div className="rail-card-title"><h3><Users size={15}/> Your squad</h3><button onClick={() => setMessage('Friends and messaging arrive in batch 4.')}>Find players</button></div><div className="squad-empty"><div className="squad-avatars"><span>✦</span><span>G</span><span>+</span></div><p>Your party is waiting.<br/>Meet players who get your game.</p><button onClick={() => setMessage('Social connections arrive in batch 4.')}>Find your people <span>→</span></button></div></div>
        <div className="right-footer"><span>About</span><span>Guidelines</span><span>Privacy</span><span>© 2026 GameHub</span></div>
      </aside>
      <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.slice(0, 5).map(({ label, icon: Icon, active }) => <button key={label} className={active ? 'mobile-active' : ''} onClick={() => label !== 'Home' && setMessage(`${label} is coming in a future batch.`)}><Icon size={19}/><span>{label}</span></button>)}</nav>
      <span className="sr-only"><Hash/><X/></span>
    </main>
  );
}
