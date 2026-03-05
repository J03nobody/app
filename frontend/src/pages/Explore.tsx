import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Users, FileText, Hash } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api, { Post, User } from '../api';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import { BadgeCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Explore() {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [tab, setTab] = useState<'posts' | 'people'>('posts');
  const [posts, setPosts] = useState<Post[]>([]);
  const [people, setPeople] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [explored, setExplored] = useState<Post[]>([]);

  // Load explore feed
  useEffect(() => {
    api.get('/feed/explore').then(res => setExplored(res.data.posts)).catch(() => {});
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) { setQuery(q); doSearch(q); }
  }, [searchParams]);

  async function doSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const [postsRes, peopleRes] = await Promise.all([
        api.get('/feed/search', { params: { q, type: 'posts' } }),
        api.get('/feed/search', { params: { q, type: 'users' } }),
      ]);
      setPosts(postsRes.data.results);
      setPeople(peopleRes.data.results);
    } catch {}
    setLoading(false);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ q: query.trim() });
    doSearch(query.trim());
  }

  const hasSearch = !!searchParams.get('q');

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold mb-3">{t('nav.explore')}</h1>
          <form onSubmit={handleSearch}>
            <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2.5">
              <Search size={18} className="text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t('explore.search')}
                className="flex-1 bg-transparent text-sm outline-none text-gray-900 placeholder-gray-400"
              />
              {query && (
                <button type="button" onClick={() => { setQuery(''); setSearchParams({}); }} className="text-gray-400 hover:text-gray-600">✕</button>
              )}
            </div>
          </form>
        </div>

        {hasSearch && (
          <div className="flex border-b border-gray-200">
            <button onClick={() => setTab('posts')} className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${tab === 'posts' ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500'}`}>
              <FileText size={16} /> {t('explore.searchPosts')}
            </button>
            <button onClick={() => setTab('people')} className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${tab === 'people' ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500'}`}>
              <Users size={16} /> {t('explore.searchPeople')}
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-eu-blue border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {hasSearch && !loading && tab === 'posts' && (
        <>
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onUpdate={updated => setPosts(prev => prev.map(p => p.id === updated.id ? updated : p))}
            />
          ))}
          {posts.length === 0 && <div className="text-center py-12 text-gray-400"><p>{t('common.noResults')}</p></div>}
        </>
      )}

      {hasSearch && !loading && tab === 'people' && (
        <>
          {people.map(u => (
            <UserRow key={u.id} user={u} currentUserId={currentUser?.id} />
          ))}
          {people.length === 0 && <div className="text-center py-12 text-gray-400"><p>{t('common.noResults')}</p></div>}
        </>
      )}

      {!hasSearch && !loading && (
        <div>
          <div className="px-4 py-3 font-semibold text-gray-700 border-b border-gray-100 bg-gray-50">
            Latest from Europe
          </div>
          {explored.map(post => (
            <PostCard key={post.id} post={post} onUpdate={updated => setExplored(prev => prev.map(p => p.id === updated.id ? updated : p))} />
          ))}
        </div>
      )}
    </div>
  );
}

function UserRow({ user, currentUserId }: { user: User; currentUserId?: string }) {
  const [following, setFollowing] = useState(user.is_following || false);

  async function handleFollow(e: React.MouseEvent) {
    e.preventDefault();
    try {
      const res = await api.post(`/users/${user.username}/follow`);
      setFollowing(res.data.following);
    } catch {}
  }

  return (
    <Link to={`/profile/${user.username}`} className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 border-b border-gray-100">
      <Avatar color={user.avatar_color} username={user.username} size="md" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold">{user.display_name}</span>
          {user.is_verified ? <BadgeCheck size={15} className="text-eu-blue" /> : null}
        </div>
        <p className="text-gray-500 text-sm">@{user.username}</p>
        {user.bio && <p className="text-sm text-gray-600 truncate mt-0.5">{user.bio}</p>}
      </div>
      {currentUserId && user.id !== currentUserId && (
        <button
          onClick={handleFollow}
          className={following ? 'btn-outline text-sm py-1.5 px-4' : 'btn-primary text-sm py-1.5 px-4'}
        >
          {following ? 'Following' : 'Follow'}
        </button>
      )}
    </Link>
  );
}
