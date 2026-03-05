import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Repeat2, MessageCircle, Trash2, Share2, BadgeCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Post } from '../api';
import Avatar from './Avatar';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';

interface PostCardProps {
  post: Post;
  onDelete?: (id: string) => void;
  onUpdate?: (post: Post) => void;
  showReplyContext?: boolean;
}

export default function PostCard({ post, onDelete, onUpdate, showReplyContext }: PostCardProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liking, setLiking] = useState(false);
  const [reposting, setReposting] = useState(false);

  // If this is a repost, show original
  const displayPost = post.repost_of || post;
  const isRepost = !!post.repost_of;

  async function handleLike(e: React.MouseEvent) {
    e.stopPropagation();
    if (!user) return navigate('/login');
    if (liking) return;
    setLiking(true);
    try {
      const res = await api.post(`/posts/${displayPost.id}/like`);
      const updatedPost = {
        ...post,
        ...(isRepost ? {
          repost_of: {
            ...displayPost,
            liked: res.data.liked,
            likes_count: displayPost.likes_count + (res.data.liked ? 1 : -1)
          }
        } : {
          liked: res.data.liked,
          likes_count: post.likes_count + (res.data.liked ? 1 : -1)
        })
      };
      onUpdate?.(updatedPost as Post);
    } catch {}
    setLiking(false);
  }

  async function handleRepost(e: React.MouseEvent) {
    e.stopPropagation();
    if (!user) return navigate('/login');
    if (reposting) return;
    setReposting(true);
    try {
      const res = await api.post(`/posts/${displayPost.id}/repost`);
      const updatedPost = {
        ...post,
        ...(isRepost ? {
          repost_of: {
            ...displayPost,
            reposted: res.data.reposted,
            reposts_count: displayPost.reposts_count + (res.data.reposted ? 1 : -1)
          }
        } : {
          reposted: res.data.reposted,
          reposts_count: post.reposts_count + (res.data.reposted ? 1 : -1)
        })
      };
      onUpdate?.(updatedPost as Post);
    } catch {}
    setReposting(false);
  }

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post.id}`);
      onDelete?.(post.id);
    } catch {}
  }

  const author = displayPost.author;
  const liked = isRepost ? displayPost.liked : post.liked;
  const reposted = isRepost ? displayPost.reposted : post.reposted;

  return (
    <article
      className="card hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-100 rounded-none first:rounded-t-xl last:rounded-b-xl last:border-b-0"
      onClick={() => navigate(`/post/${displayPost.id}`)}
    >
      <div className="p-4">
        {/* Repost indicator */}
        {isRepost && (
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 ml-12">
            <Repeat2 size={14} />
            <Link to={`/profile/${post.author.username}`} onClick={e => e.stopPropagation()} className="hover:underline font-medium">
              {post.author.display_name}
            </Link>
            <span>reposted</span>
          </div>
        )}

        {/* Reply context */}
        {showReplyContext && post.reply_to && (
          <div className="text-xs text-gray-500 mb-2 ml-12">
            Replying to <Link to={`/profile/${post.reply_to.username}`} onClick={e => e.stopPropagation()} className="text-eu-blue hover:underline">@{post.reply_to.username}</Link>
          </div>
        )}

        <div className="flex gap-3">
          <Link to={`/profile/${author.username}`} onClick={e => e.stopPropagation()}>
            <Avatar color={author.avatar_color} username={author.username} size="md" />
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/profile/${author.username}`}
                onClick={e => e.stopPropagation()}
                className="font-semibold text-gray-900 hover:underline flex items-center gap-1"
              >
                {author.display_name}
                {author.is_verified ? <BadgeCheck size={16} className="text-eu-blue" /> : null}
              </Link>
              <span className="text-gray-500 text-sm">@{author.username}</span>
              <span className="text-gray-400 text-sm">·</span>
              <span className="text-gray-500 text-sm">
                {formatDistanceToNow(new Date(displayPost.created_at), { addSuffix: true })}
              </span>
            </div>

            <p className="mt-1 text-gray-900 whitespace-pre-wrap break-words leading-relaxed">
              {renderContent(displayPost.content)}
            </p>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-3 -ml-1.5">
              <button
                className="post-action-btn"
                onClick={e => { e.stopPropagation(); navigate(`/post/${displayPost.id}`); }}
                title={t('post.reply')}
              >
                <MessageCircle size={18} />
                {displayPost.replies_count > 0 && <span>{displayPost.replies_count}</span>}
              </button>

              <button
                className={`post-action-btn ${reposted ? 'text-green-600 hover:text-green-700' : ''}`}
                onClick={handleRepost}
                title={t('post.repost')}
              >
                <Repeat2 size={18} />
                {displayPost.reposts_count > 0 && <span>{displayPost.reposts_count}</span>}
              </button>

              <button
                className={`post-action-btn ${liked ? 'text-red-500 hover:text-red-600' : ''}`}
                onClick={handleLike}
                title={t('post.like')}
              >
                <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
                {displayPost.likes_count > 0 && <span>{displayPost.likes_count}</span>}
              </button>

              {user && user.id === post.user_id && (
                <button
                  className="post-action-btn hover:text-red-500"
                  onClick={handleDelete}
                  title={t('post.delete')}
                >
                  <Trash2 size={18} />
                </button>
              )}

              <button
                className="post-action-btn ml-auto"
                onClick={e => {
                  e.stopPropagation();
                  navigator.clipboard?.writeText(`${window.location.origin}/post/${displayPost.id}`);
                }}
                title={t('post.share')}
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function renderContent(content: string) {
  const parts = content.split(/(#\w+|@\w+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('#')) {
      return (
        <Link key={i} to={`/hashtag/${part.slice(1)}`} onClick={e => e.stopPropagation()} className="text-eu-blue hover:underline font-medium">
          {part}
        </Link>
      );
    }
    if (part.startsWith('@')) {
      return (
        <Link key={i} to={`/profile/${part.slice(1)}`} onClick={e => e.stopPropagation()} className="text-eu-blue hover:underline font-medium">
          {part}
        </Link>
      );
    }
    return part;
  });
}
