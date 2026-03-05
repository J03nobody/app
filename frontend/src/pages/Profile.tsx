import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { MapPin, Link2, Calendar, BadgeCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import api, { User, Post } from '../api';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [tab, setTab] = useState<'posts' | 'followers' | 'following'>('posts');
  const [followers, setFollowers] = useState<User[]>([]);
  const [followingList, setFollowingList] = useState<User[]>([]);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    Promise.all([
      api.get(`/users/${username}`),
      api.get(`/users/${username}/posts`)
    ]).then(([userRes, postsRes]) => {
      setProfileUser(userRes.data.user);
      setFollowing(userRes.data.user.is_following);
      setPosts(postsRes.data.posts);
    }).catch(() => navigate('/404')).finally(() => setLoading(false));
  }, [username]);

  useEffect(() => {
    if (tab === 'followers' && username) {
      api.get(`/users/${username}/followers`).then(res => setFollowers(res.data.users));
    } else if (tab === 'following' && username) {
      api.get(`/users/${username}/following`).then(res => setFollowingList(res.data.users));
    }
  }, [tab, username]);

  async function handleFollow() {
    if (!currentUser) return navigate('/login');
    setFollowLoading(true);
    try {
      const res = await api.post(`/users/${username}/follow`);
      setFollowing(res.data.following);
      setProfileUser(prev => prev ? {
        ...prev,
        followers_count: prev.followers_count + (res.data.following ? 1 : -1)
      } : prev);
    } catch {}
    setFollowLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-eu-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profileUser) return <div className="p-8 text-center text-gray-500">User not found</div>;

  const isOwnProfile = currentUser?.id === profileUser.id;

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10 px-4 py-3 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="font-bold text-lg">{profileUser.display_name}</h1>
          <p className="text-gray-500 text-sm">{profileUser.posts_count} posts</p>
        </div>
      </div>

      {/* Banner */}
      <div className="h-32 bg-gradient-to-r from-eu-blue to-eu-blue-light" />

      {/* Profile info */}
      <div className="px-4 pb-4 border-b border-gray-200">
        <div className="flex items-end justify-between -mt-8 mb-4">
          <Avatar color={profileUser.avatar_color} username={profileUser.username} size="xl" className="ring-4 ring-white" />

          {isOwnProfile ? (
            <Link to="/settings" className="btn-outline text-sm">
              {t('profile.editProfile')}
            </Link>
          ) : (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              className={following ? 'btn-outline text-sm' : 'btn-primary text-sm'}
            >
              {following ? t('profile.unfollow') : t('profile.follow')}
            </button>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold">{profileUser.display_name}</h2>
            {profileUser.is_verified ? <BadgeCheck size={20} className="text-eu-blue" /> : null}
          </div>
          <p className="text-gray-500">@{profileUser.username}</p>

          {profileUser.bio && <p className="mt-3 text-gray-900">{profileUser.bio}</p>}

          <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
            {profileUser.location && (
              <span className="flex items-center gap-1.5"><MapPin size={15} />{profileUser.location}</span>
            )}
            {profileUser.website && (
              <a href={profileUser.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-eu-blue hover:underline">
                <Link2 size={15} />{profileUser.website.replace(/^https?:\/\//, '')}
              </a>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar size={15} />
              {t('profile.joinedOn')} {format(new Date(profileUser.created_at), 'MMMM yyyy')}
            </span>
          </div>

          <div className="flex gap-5 mt-3 text-sm">
            <button onClick={() => setTab('following')} className="hover:underline">
              <span className="font-bold text-gray-900">{profileUser.following_count}</span>{' '}
              <span className="text-gray-500">{t('profile.following')}</span>
            </button>
            <button onClick={() => setTab('followers')} className="hover:underline">
              <span className="font-bold text-gray-900">{profileUser.followers_count}</span>{' '}
              <span className="text-gray-500">{t('profile.followers')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 sticky top-16 bg-white z-10">
        {(['posts', 'followers', 'following'] as const).map(t_ => (
          <button
            key={t_}
            onClick={() => setTab(t_)}
            className={`flex-1 py-3 text-sm font-semibold capitalize border-b-2 transition-colors ${tab === t_ ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500'}`}
          >
            {t_ === 'posts' ? t('profile.posts') : t_ === 'followers' ? t('profile.followers') : t('profile.following')}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'posts' && (
        <div>
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={id => setPosts(prev => prev.filter(p => p.id !== id))}
              onUpdate={updated => setPosts(prev => prev.map(p => p.id === updated.id ? updated : p))}
            />
          ))}
          {posts.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="font-medium">No posts yet</p>
            </div>
          )}
        </div>
      )}

      {tab === 'followers' && <UserList users={followers} />}
      {tab === 'following' && <UserList users={followingList} />}
    </div>
  );
}

function UserList({ users }: { users: User[] }) {
  if (users.length === 0) {
    return <div className="text-center py-12 text-gray-400"><p>None yet</p></div>;
  }
  return (
    <div>
      {users.map(u => (
        <Link key={u.id} to={`/profile/${u.username}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
          <Avatar color={u.avatar_color} username={u.username} size="md" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-gray-900">{u.display_name}</span>
              {u.is_verified ? <BadgeCheck size={15} className="text-eu-blue" /> : null}
            </div>
            <p className="text-gray-500 text-sm">@{u.username}</p>
            {u.bio && <p className="text-gray-600 text-sm truncate mt-0.5">{u.bio}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}
