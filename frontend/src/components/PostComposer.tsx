import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';
import api, { Post } from '../api';

interface PostComposerProps {
  replyToId?: string;
  onPost?: (post: Post) => void;
  placeholder?: string;
  compact?: boolean;
}

const MAX_LENGTH = 500;

export default function PostComposer({ replyToId, onPost, placeholder, compact = false }: PostComposerProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  const remaining = MAX_LENGTH - content.length;
  const isNearLimit = remaining <= 50;
  const isOverLimit = remaining < 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || isOverLimit || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/posts', { content: content.trim(), reply_to_id: replyToId });
      setContent('');
      onPost?.(res.data.post);
    } catch (err: any) {
      setError(err.response?.data?.error || t('common.error'));
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className={`bg-white ${compact ? 'p-3' : 'p-4'} border-b border-gray-200`}>
      <div className="flex gap-3">
        <Avatar color={user.avatar_color} username={user.username} size={compact ? 'sm' : 'md'} />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={placeholder || t('post.placeholder')}
            rows={compact ? 2 : 3}
            className="w-full resize-none border-none outline-none text-gray-900 placeholder-gray-400 text-base leading-relaxed bg-transparent"
            maxLength={MAX_LENGTH + 10}
          />

          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-1 text-eu-blue">
              <Globe2 size={16} />
              <span className="text-xs text-gray-500">Everyone can see this</span>
            </div>
            <div className="flex items-center gap-3">
              {content.length > 0 && (
                <span className={`text-sm font-medium ${isNearLimit ? (isOverLimit ? 'text-red-500' : 'text-orange-500') : 'text-gray-400'}`}>
                  {remaining}
                </span>
              )}
              <button
                type="submit"
                disabled={!content.trim() || isOverLimit || submitting}
                className="btn-primary text-sm py-1.5 px-5"
              >
                {submitting ? '...' : t('post.submit')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
