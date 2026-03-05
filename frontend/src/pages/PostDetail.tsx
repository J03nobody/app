import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api, { Post } from '../api';
import PostCard from '../components/PostCard';
import PostComposer from '../components/PostComposer';
import { useAuth } from '../contexts/AuthContext';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [replies, setReplies] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      api.get(`/posts/${id}`),
      api.get(`/posts/${id}/replies`)
    ]).then(([postRes, repliesRes]) => {
      setPost(postRes.data.post);
      setReplies(repliesRes.data.replies);
    }).catch(() => navigate('/404')).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-eu-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) return <div className="p-8 text-center text-gray-500">Post not found</div>;

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10 px-4 py-3 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-bold text-lg">Post</h1>
      </div>

      <PostCard
        post={post}
        onDelete={() => navigate(-1)}
        onUpdate={setPost}
      />

      {user && (
        <PostComposer
          replyToId={post.repost_of?.id || post.id}
          onPost={newPost => setReplies(prev => [...prev, newPost])}
          placeholder={`Reply to @${post.author.username}...`}
          compact
        />
      )}

      {replies.length > 0 && (
        <div className="border-t border-gray-200">
          <div className="px-4 py-2 text-sm font-semibold text-gray-500 bg-gray-50">
            {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
          </div>
          {replies.map(reply => (
            <PostCard
              key={reply.id}
              post={reply}
              onDelete={id => setReplies(prev => prev.filter(r => r.id !== id))}
              onUpdate={updated => setReplies(prev => prev.map(r => r.id === updated.id ? updated : r))}
            />
          ))}
        </div>
      )}

      {replies.length === 0 && (
        <div className="text-center py-8 text-gray-400 text-sm">
          No replies yet. Be the first to reply!
        </div>
      )}
    </div>
  );
}
