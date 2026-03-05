import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../api';

interface Hashtag {
  name: string;
  posts_count: number;
}

export default function TrendingPanel() {
  const { t } = useTranslation();
  const [hashtags, setHashtags] = useState<Hashtag[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/feed/trending').then(res => setHashtags(res.data.hashtags)).catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="card p-3">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('explore.search')}
            className="flex-1 bg-transparent text-sm outline-none text-gray-900 placeholder-gray-400"
            onKeyDown={e => {
              if (e.key === 'Enter' && search.trim()) {
                window.location.href = `/explore?q=${encodeURIComponent(search.trim())}`;
              }
            }}
          />
        </div>
      </div>

      {/* Trending hashtags */}
      {hashtags.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2 font-semibold text-gray-900">
              <TrendingUp size={18} className="text-eu-blue" />
              <span>{t('explore.trending')}</span>
            </div>
          </div>
          {hashtags.map((tag, i) => (
            <Link
              key={tag.name}
              to={`/hashtag/${tag.name}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
            >
              <div>
                <div className="text-xs text-gray-500">#{i + 1} Trending</div>
                <div className="font-semibold text-gray-900">#{tag.name}</div>
                <div className="text-xs text-gray-500">{tag.posts_count} posts</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* EU Info Card */}
      <div className="card p-4 bg-gradient-to-br from-eu-blue to-eu-blue-light text-white">
        <div className="text-2xl mb-2">🇪🇺</div>
        <h3 className="font-bold text-lg">Agora</h3>
        <p className="text-blue-100 text-sm mt-1">Your privacy-first social platform, built in Europe, for Europe.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {['GDPR', 'DSA', 'Open Source'].map(badge => (
            <span key={badge} className="bg-white bg-opacity-20 px-2 py-0.5 rounded-full text-xs font-medium">
              {badge}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
