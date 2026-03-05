import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Hash } from 'lucide-react';
import api, { Post } from '../api';
import PostCard from '../components/PostCard';

export default function HashtagFeed() {
  const { tag } = useParams<{ tag: string }>();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tag) return;
    api.get(`/feed/hashtag/${tag}`).then(res => {
      setPosts(res.data.posts);
      setCount(res.data.hashtag?.posts_count || 0);
    }).finally(() => setLoading(false));
  }, [tag]);

  return (
    <div>
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10 px-4 py-3 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-1">
            <Hash size={20} />{tag}
          </h1>
          <p className="text-sm text-gray-500">{count} posts</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-2 border-eu-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {posts.map(post => (
            <PostCard key={post.id} post={post} onUpdate={updated => setPosts(prev => prev.map(p => p.id === updated.id ? updated : p))} />
          ))}
          {posts.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p>No posts with #{tag} yet</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
