import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import PostCard from '../components/PostCard';
import PostComposer from '../components/PostComposer';
import api, { Post } from '../api';

export default function Home() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [tab, setTab] = useState<'home' | 'explore'>('home');

  const fetchPosts = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const endpoint = user && tab === 'home' ? '/feed/home' : '/feed/explore';
      const params = reset ? {} : cursor ? { cursor } : {};
      const res = await api.get(endpoint, { params });
      const newPosts = res.data.posts;
      setPosts(prev => reset ? newPosts : [...prev, ...newPosts]);
      setCursor(res.data.next_cursor);
      setHasMore(!!res.data.next_cursor);
    } catch {}
    setLoading(false);
  }, [user, tab, cursor]);

  useEffect(() => {
    setCursor(null);
    setPosts([]);
    setHasMore(true);
    fetchPosts(true);
  }, [user, tab]);

  function handleNewPost(post: Post) {
    setPosts(prev => [post, ...prev]);
  }

  function handleDelete(id: string) {
    setPosts(prev => prev.filter(p => p.id !== id));
  }

  function handleUpdate(updated: Post) {
    setPosts(prev => prev.map(p => p.id === updated.id ? updated : p));
  }

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-gray-900">
            {user ? t('nav.home') : t('appName')}
          </h1>
        </div>

        {user && (
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setTab('home')}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${tab === 'home' ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              For You
            </button>
            <button
              onClick={() => setTab('explore')}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${tab === 'explore' ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {t('nav.explore')}
            </button>
          </div>
        )}
      </div>

      {/* Composer */}
      {user && <PostComposer onPost={handleNewPost} />}

      {/* Welcome banner for guests */}
      {!user && (
        <div className="bg-gradient-to-br from-eu-blue to-eu-blue-light text-white p-6 border-b border-gray-200">
          <div className="text-4xl mb-3">🇪🇺</div>
          <h2 className="text-2xl font-bold">Welcome to Agora</h2>
          <p className="text-blue-100 mt-2 leading-relaxed">
            The European public square. Privacy-first, GDPR-compliant social media built for European values.
          </p>
          <div className="flex gap-3 mt-4">
            <Link to="/register" className="bg-white text-eu-blue font-semibold px-5 py-2 rounded-full text-sm hover:bg-blue-50 transition-colors">
              Join Agora
            </Link>
            <Link to="/login" className="border border-white text-white font-semibold px-5 py-2 rounded-full text-sm hover:bg-white/10 transition-colors">
              Log in
            </Link>
          </div>
        </div>
      )}

      {/* Posts */}
      <div>
        {posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
            showReplyContext
          />
        ))}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-eu-blue border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && hasMore && (
          <button
            onClick={() => fetchPosts()}
            className="w-full py-4 text-eu-blue font-medium hover:bg-blue-50 transition-colors"
          >
            Load more
          </button>
        )}

        {!loading && !hasMore && posts.length > 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            You've reached the end 🌍
          </div>
        )}

        {!loading && posts.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-4">📢</div>
            <p className="font-medium">No posts yet</p>
            <p className="text-sm mt-1">
              {user ? 'Follow people to see their posts here' : 'Be the first to post something!'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
