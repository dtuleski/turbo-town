import { useState, useEffect } from 'react';
import { getAdminAnalytics, listAllUsers, AdminAnalytics, AdminUserInfo } from '@/api/admin';
import { getReviewStats, ReviewStats } from '@/api/game';
import { fetchAuthSession } from 'aws-amplify/auth';
import Button from '@/components/common/Button';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminGuard } from '@/hooks/useAdminGuard';
import { providerLabelKey, shortUserId } from '@/utils/adminUsers';

// Direct API call to bypass GraphQL parsing issues
const fetchAdminAnalyticsDirect = async (): Promise<AdminAnalytics> => {
  try {
    // Get auth token from Amplify
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    
    if (!token) {
      throw new Error('No auth token available');
    }

    console.log('Making direct API call with token:', token.substring(0, 50) + '...');

    const response = await fetch(import.meta.env.VITE_GAME_ENDPOINT || 'https://l8ra6nktb6.execute-api.us-east-1.amazonaws.com/game/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: `
          query GetAdminAnalytics {
            getAdminAnalytics {
              overview {
                totalUsers
                dau
                mau
                totalGamesPlayed
                totalGamesToday
                totalGamesThisWeek
                totalGamesThisMonth
                avgGamesPerUser
                conversionRate
              }
              usersByTier {
                tier
                count
                percentage
                avgGamesPerUser
                totalRevenue
              }
              recentActivity {
                last24Hours { uniqueUsers totalGames avgGamesPerUser }
                last7Days { uniqueUsers totalGames avgGamesPerUser }
                last30Days { uniqueUsers totalGames avgGamesPerUser }
              }
              topUsers {
                userId
                username
                email
                tier
                gamesPlayed
                lastActive
              }
              gamesByType {
                gameType
                plays
              }
            }
          }
        `,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('Direct API response:', JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error('GraphQL errors:', result.errors);
      throw new Error(result.errors[0]?.message || 'GraphQL error');
    }

    const overview = result.data?.getAdminAnalytics?.overview;
    const analyticsData = result.data?.getAdminAnalytics;
    console.log('Overview data received:', overview);
    console.log('Total users:', overview?.totalUsers);
    console.log('DAU:', overview?.dau);
    console.log('Total games played:', overview?.totalGamesPlayed);

    // Return full data from API
    return {
      overview: overview || {
        totalUsers: 0,
        dau: 0,
        mau: 0,
        totalGamesPlayed: 0,
        totalGamesToday: 0,
        totalGamesThisWeek: 0,
        totalGamesThisMonth: 0,
        avgGamesPerUser: 0,
        conversionRate: 0,
      },
      usersByTier: analyticsData?.usersByTier || [
        { tier: 'FREE', count: 0, percentage: 0, avgGamesPerUser: 0, totalRevenue: 0 },
        { tier: 'LIGHT', count: 0, percentage: 0, avgGamesPerUser: 0, totalRevenue: 0 },
        { tier: 'STANDARD', count: 0, percentage: 0, avgGamesPerUser: 0, totalRevenue: 0 },
        { tier: 'PREMIUM', count: 0, percentage: 0, avgGamesPerUser: 0, totalRevenue: 0 },
      ],
      recentActivity: analyticsData?.recentActivity || {
        last24Hours: { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 },
        last7Days: { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 },
        last30Days: { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 },
      },
      topUsers: analyticsData?.topUsers || [],
      gamesByType: analyticsData?.gamesByType || [],
    };
  } catch (error) {
    console.error('Direct API call failed:', error);
    throw error;
  }
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isAdmin = useAdminGuard();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<AdminUserInfo[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 50, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'users'>('overview');
  const [filterTier, setFilterTier] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [reviewStats, setReviewStats] = useState<{ perGame: ReviewStats[]; overall: ReviewStats } | null>(null);
  const [monthlySignups, setMonthlySignups] = useState<{ month: string; count: number }[]>([]);

  useEffect(() => {
    if (isAdmin === true) {
      loadData();
    }
  }, [isAdmin]);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab, filterTier, sortBy, pagination.page]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching admin analytics...');
      
      // Try direct API call first to bypass Apollo Client parsing issues
      try {
        const data = await fetchAdminAnalyticsDirect();
        console.log('Direct API analytics data:', data);
        console.log('Setting analytics state with:', {
          totalUsers: data.overview.totalUsers,
          dau: data.overview.dau,
          totalGamesPlayed: data.overview.totalGamesPlayed
        });
        setAnalytics(data);
        
        // Load review stats
        try {
          const reviews = await getReviewStats();
          setReviewStats(reviews);
        } catch (e) {
          console.warn('Failed to load review stats:', e);
        }

        // Load user signup data for histogram
        try {
          const usersData = await listAllUsers({ page: 1, pageSize: 200, sortBy: 'createdAt', sortOrder: 'asc' });
          const buckets: Record<string, number> = {};
          for (const user of usersData.users) {
            if (user.createdAt) {
              const date = new Date(user.createdAt);
              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
              buckets[key] = (buckets[key] || 0) + 1;
            }
          }
          // Fill in missing months between first and current month
          const keys = Object.keys(buckets).sort();
          if (keys.length > 0) {
            const [startYear, startMonth] = keys[0].split('-').map(Number);
            const now = new Date();
            const endYear = now.getFullYear();
            const endMonth = now.getMonth() + 1;
            const filled: { month: string; count: number }[] = [];
            let y = startYear, m = startMonth;
            while (y < endYear || (y === endYear && m <= endMonth)) {
              const key = `${y}-${String(m).padStart(2, '0')}`;
              filled.push({ month: key, count: buckets[key] || 0 });
              m++;
              if (m > 12) { m = 1; y++; }
            }
            setMonthlySignups(filled);
          }
        } catch (e) {
          console.warn('Failed to load signup data:', e);
        }
        
        return;
      } catch (directError) {
        console.warn('Direct API call failed, trying Apollo Client:', directError);
      }
      
      // Fallback to Apollo Client
      const data = await getAdminAnalytics();
      console.log('Apollo Client analytics data:', data);
      setAnalytics(data);
      
    } catch (err: any) {
      console.error('Failed to load analytics:', err);
      setError(err.message || 'Failed to load analytics');
      
      // Set fallback data so dashboard doesn't show zeros
      setAnalytics({
        overview: {
          totalUsers: 0,
          dau: 0,
          mau: 0,
          totalGamesPlayed: 0,
          totalGamesToday: 0,
          totalGamesThisWeek: 0,
          totalGamesThisMonth: 0,
          avgGamesPerUser: 0,
          conversionRate: 0,
        },
        usersByTier: [],
        recentActivity: {
          last24Hours: { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 },
          last7Days: { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 },
          last30Days: { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 },
        },
        topUsers: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await listAllUsers({
        page: pagination.page,
        pageSize: pagination.pageSize,
        tier: filterTier || undefined,
        sortBy,
        sortOrder: 'desc',
      });
      
      console.log('Users data received:', data);
      
      if (data && data.users && data.pagination) {
        setUsers(data.users);
        setPagination(data.pagination);
      } else {
        console.error('Invalid users data structure:', data);
        setUsers([]);
        setPagination({ total: 0, page: 1, pageSize: 50, hasMore: false });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load users');
      console.error('Failed to load users:', err);
      setUsers([]);
      setPagination({ total: 0, page: 1, pageSize: 50, hasMore: false });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  if (loading && !analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <Button onClick={() => window.location.href = '/'}>Go Home</Button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">DashDen Analytics & User Management</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-primary-blue text-primary-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-primary-blue text-primary-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              👥 Users ({analytics?.overview?.totalUsers || 0})
            </button>
            <button
              onClick={() => window.location.href = '/admin/language-maintenance'}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 font-medium text-sm"
            >
              🌐 Language Data
            </button>
            <button
              onClick={() => window.location.href = '/admin/subscriptions'}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 font-medium text-sm"
            >
              💎 Subscriptions
            </button>
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && analytics && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Users"
                value={analytics.overview?.totalUsers || 0}
                icon="👥"
                color="blue"
              />
              <MetricCard
                title="DAU"
                value={analytics.overview?.dau || 0}
                subtitle="Daily Active Users"
                icon="📈"
                color="green"
              />
              <MetricCard
                title="MAU"
                value={analytics.overview?.mau || 0}
                subtitle="Monthly Active Users"
                icon="📊"
                color="purple"
              />
              <MetricCard
                title="Conversion Rate"
                value={`${(analytics.overview?.conversionRate || 0).toFixed(1)}%`}
                subtitle="Free → Paid"
                icon="💰"
                color="yellow"
              />
            </div>

            {/* Games Played */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Games"
                value={analytics.overview?.totalGamesPlayed || 0}
                icon="🎮"
                color="indigo"
              />
              <MetricCard
                title="Today"
                value={analytics.overview?.totalGamesToday || 0}
                icon="📅"
                color="blue"
              />
              <MetricCard
                title="This Week"
                value={analytics.overview?.totalGamesThisWeek || 0}
                icon="📆"
                color="green"
              />
              <MetricCard
                title="This Month"
                value={analytics.overview?.totalGamesThisMonth || 0}
                icon="🗓️"
                color="purple"
              />
            </div>

            {/* Users by Tier */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4">Users by Subscription Tier</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(analytics.usersByTier || []).map((tier) => (
                  <div key={tier.tier} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">{tier.tier}</h3>
                      <span className="text-2xl">
                        {tier.tier === 'FREE' ? '🆓' : tier.tier === 'BASIC' ? '💎' : '👑'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Users:</span>
                        <span className="font-semibold">{tier.count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Percentage:</span>
                        <span className="font-semibold">{tier.percentage.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Avg Games:</span>
                        <span className="font-semibold">{tier.avgGamesPerUser.toFixed(1)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenue:</span>
                        <span className="font-semibold text-green-600">
                          {formatCurrency(tier.totalRevenue)}/mo
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* New Members Histogram */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4">📈 New Members per Month</h2>
              {monthlySignups.length > 0 ? (
                <div className="overflow-x-auto">
                  <div className="flex items-end gap-2 min-w-[400px] px-2" style={{ height: 220 }}>
                    {monthlySignups.map((item) => {
                      const maxCount = Math.max(...monthlySignups.map(s => s.count), 1);
                      const barHeight = item.count === 0 ? 2 : Math.max(12, (item.count / maxCount) * 180);
                      const monthLabel = item.month.slice(5); // "07"
                      const yearLabel = item.month.slice(2, 4); // "25"
                      const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                      const monthName = monthNames[parseInt(monthLabel) - 1] || monthLabel;
                      return (
                        <div key={item.month} className="flex-1 flex flex-col items-center justify-end min-w-[40px]" style={{ height: '100%' }}>
                          <span className="text-xs font-bold text-gray-700 mb-1">{item.count}</span>
                          <div
                            className={`w-full rounded-t-md ${item.count === 0 ? 'bg-gray-200' : 'bg-gradient-to-t from-blue-600 to-blue-400'}`}
                            style={{ height: barHeight }}
                          />
                          <span className="text-[10px] text-gray-600 mt-2 font-medium">
                            {monthName}'{yearLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No signup data available</p>
              )}
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ActivityCard
                  title="Last 24 Hours"
                  data={analytics.recentActivity?.last24Hours || { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 }}
                />
                <ActivityCard
                  title="Last 7 Days"
                  data={analytics.recentActivity?.last7Days || { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 }}
                />
                <ActivityCard
                  title="Last 30 Days"
                  data={analytics.recentActivity?.last30Days || { uniqueUsers: 0, totalGames: 0, avgGamesPerUser: 0 }}
                />
              </div>
            </div>

            {/* Top Users */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4">🏆 Top 10 Users</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tier</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Games Played</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(analytics.topUsers || []).map((user, index) => (
                      <tr key={user.userId}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.username}
                          <div className="text-xs font-mono text-gray-400" title={`${t('admin.userId')}: ${user.userId}`}>
                            #{shortUserId(user.userId)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <TierBadge tier={user.tier} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-primary-blue">
                          {user.gamesPlayed}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(user.lastActive)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Game Popularity - Plays per Game */}
            {analytics.gamesByType && analytics.gamesByType.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">🎮 Game Popularity (by plays)</h2>
                <div className="space-y-3">
                  {analytics.gamesByType.map((game, index) => {
                    const GAME_NAMES: Record<string, string> = {
                      MEMORY_MATCH: 'Memory Match', MATH_CHALLENGE: 'Math Challenge', WORD_PUZZLE: 'Word Puzzle',
                      LANGUAGE_LEARNING: 'Language Learning', SUDOKU: 'Sudoku', JIGSAW_PUZZLE: 'Jigsaw Puzzle',
                      BUBBLE_POP: 'Bubble Pop', SEQUENCE_MEMORY: 'Sequence Memory', CODE_A_BOT: 'Code-a-Bot',
                      GEO_QUIZ: 'Geo Quiz', HISTORY_QUIZ: 'History Quiz', CIVICS_QUIZ: 'Civics Quiz',
                      COLOR_BY_NUMBER: 'Color by Number', HANGMAN: 'Hangman', TIC_TAC_TOE: 'Tic Tac Toe',
                      SCRATCH_CODING: 'Scratch Coding', MATH_MAZE: 'Math Maze', PATTERN_RECALL: 'Pattern Recall',
                      SPACE_ENTRY: 'Space Entry', BOND_AND_BURN: 'Bond & Burn', TRAFFIC_LAB: 'Traffic Lab',
                      MINI_GOLF: 'Mini Golf', CIRCUIT_BUILDER: 'Circuit Builder',
                      COPYCRAFT: 'CopyCraft',
                    };
                    const GAME_ICONS: Record<string, string> = {
                      MEMORY_MATCH: '🃏', MATH_CHALLENGE: '🧮', WORD_PUZZLE: '🔤',
                      LANGUAGE_LEARNING: '🌍', SUDOKU: '9️⃣', JIGSAW_PUZZLE: '🧩',
                      BUBBLE_POP: '🫧', SEQUENCE_MEMORY: '🧠', CODE_A_BOT: '🤖',
                      GEO_QUIZ: '🌍', HISTORY_QUIZ: '📜', CIVICS_QUIZ: '🇺🇸',
                      COLOR_BY_NUMBER: '🎨', HANGMAN: '🪢', TIC_TAC_TOE: '❌',
                      SCRATCH_CODING: '💻', MATH_MAZE: '🔢', PATTERN_RECALL: '🔲',
                      SPACE_ENTRY: '🚀', BOND_AND_BURN: '🔥', TRAFFIC_LAB: '🚗',
                      MINI_GOLF: '⛳', CIRCUIT_BUILDER: '⚡',
                      COPYCRAFT: '\u{1F9F1}',
                    };
                    const maxPlays = analytics.gamesByType![0]?.plays || 1;
                    const barWidth = Math.max(5, (game.plays / maxPlays) * 100);
                    return (
                      <div key={game.gameType} className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-500 w-6">{index + 1}.</span>
                        <span className="text-xl w-8">{GAME_ICONS[game.gameType] || '🎮'}</span>
                        <span className="text-sm font-medium w-36 truncate">{GAME_NAMES[game.gameType] || game.gameType}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-6 relative">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-6 rounded-full"
                            style={{ width: `${barWidth}%` }}
                          />
                          <span className="absolute right-2 top-0.5 text-xs font-bold text-gray-700">{game.plays}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Game Ratings */}
            {reviewStats && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">⭐ Game Ratings</h2>
                {/* Overall */}
                <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600">Overall Average Rating</div>
                      <div className="text-3xl font-bold text-yellow-600">
                        {reviewStats.overall.averageRating > 0 ? reviewStats.overall.averageRating.toFixed(1) : '—'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl">{'⭐'.repeat(Math.round(reviewStats.overall.averageRating))}</div>
                      <div className="text-sm text-gray-500">{reviewStats.overall.totalReviews} review{reviewStats.overall.totalReviews !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                </div>
                {/* Per game */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {reviewStats.perGame.map(game => {
                    const GAME_ICONS: Record<string, string> = {
                      MEMORY_MATCH: '🃏', MATH_CHALLENGE: '🧮', WORD_PUZZLE: '🔤',
                      LANGUAGE_LEARNING: '🌍', SUDOKU: '9️⃣', JIGSAW_PUZZLE: '🧩',
                      BUBBLE_POP: '🫧', SEQUENCE_MEMORY: '🧠', CODE_A_BOT: '🤖',
                      GEO_QUIZ: '🌍', HISTORY_QUIZ: '📜', CIVICS_QUIZ: '🇺🇸', COLOR_BY_NUMBER: '🎨', HANGMAN: '🪢', TIC_TAC_TOE: '❌',
                    };
                    const GAME_NAMES: Record<string, string> = {
                      MEMORY_MATCH: 'Memory Match', MATH_CHALLENGE: 'Math Challenge', WORD_PUZZLE: 'Word Puzzle',
                      LANGUAGE_LEARNING: 'Language', SUDOKU: 'Sudoku', JIGSAW_PUZZLE: 'Jigsaw Puzzle',
                      BUBBLE_POP: 'Bubble Pop', SEQUENCE_MEMORY: 'Sequence Memory', CODE_A_BOT: 'Code-a-Bot',
                      GEO_QUIZ: 'Geo Quiz', HISTORY_QUIZ: 'History Quiz', CIVICS_QUIZ: 'Civics Quiz', COLOR_BY_NUMBER: 'Color by Number', HANGMAN: 'Hangman', TIC_TAC_TOE: 'Tic Tac Toe',
                    };
                    return (
                      <div key={game.gameType} className="border rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{GAME_ICONS[game.gameType] || '🎮'}</span>
                          <span className="font-semibold">{GAME_NAMES[game.gameType] || game.gameType}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(s => (
                              <span key={s} className={`text-lg ${s <= Math.round(game.averageRating) ? 'opacity-100' : 'opacity-20'}`}>⭐</span>
                            ))}
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-lg">{game.averageRating > 0 ? game.averageRating.toFixed(1) : '—'}</span>
                            <span className="text-xs text-gray-500 ml-1">({game.totalReviews})</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-md p-4 flex gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Tier</label>
                <select
                  value={filterTier}
                  onChange={(e) => setFilterTier(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">All Tiers</option>
                  <option value="FREE">Free</option>
                  <option value="BASIC">Basic</option>
                  <option value="PREMIUM">Premium</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="createdAt">Join Date</option>
                  <option value="gamesPlayed">Games Played</option>
                  <option value="lastActive">Last Active</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button onClick={loadUsers} disabled={loading}>
                  {loading ? 'Loading...' : 'Refresh'}
                </Button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('admin.signIn')}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Confirmed</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tier</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Games</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Today</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate Limit</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Active</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.userId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {user.username}
                          <div className="text-xs font-mono text-gray-400" title={`${t('admin.userId')}: ${user.userId}`}>
                            #{shortUserId(user.userId)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {(user.signInProviders ?? []).length > 0 ? (
                            <div className="flex gap-1">
                              {(user.signInProviders ?? []).map((provider) => {
                                const key = providerLabelKey(provider);
                                return (
                                  <span
                                    key={provider}
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                                  >
                                    {key ? t(key) : provider}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {user.cognitoStatus === 'CONFIRMED' || user.cognitoStatus === 'EXTERNAL_PROVIDER' ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              ✓ Confirmed
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              ✗ Unconfirmed
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {user.gamesPlayed > 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <TierBadge tier={user.tier} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-primary-blue">
                          {user.gamesPlayed}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.todayPlays}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={user.rateLimit.remaining === 0 ? 'text-red-600 font-semibold' : 'text-gray-900'}>
                            {user.rateLimit.used}/{user.rateLimit.limit}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(user.lastActive)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                <div className="text-sm text-gray-700">
                  Showing {users.length} of {pagination.total} users
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                    disabled={!pagination.hasMore}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper Components

const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color: string;
}) => {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</div>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
};

const ActivityCard = ({
  title,
  data,
}: {
  title: string;
  data: { uniqueUsers: number; totalGames: number; avgGamesPerUser: number };
}) => {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-semibold mb-3">{title}</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-600">Users:</span>
          <span className="font-semibold">{data.uniqueUsers}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Games:</span>
          <span className="font-semibold">{data.totalGames}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Avg/User:</span>
          <span className="font-semibold">{data.avgGamesPerUser.toFixed(1)}</span>
        </div>
      </div>
    </div>
  );
};

const TierBadge = ({ tier }: { tier: string }) => {
  const colors: Record<string, string> = {
    FREE: 'bg-gray-100 text-gray-800',
    BASIC: 'bg-blue-100 text-blue-800',
    LIGHT: 'bg-blue-100 text-blue-800',
    PREMIUM: 'bg-purple-100 text-purple-800',
    STANDARD: 'bg-purple-100 text-purple-800',
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[tier] || colors.FREE}`}>
      {tier}
    </span>
  );
};

export default AdminDashboard;
