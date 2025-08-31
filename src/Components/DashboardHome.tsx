import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line
} from 'recharts';
import { 
  Calendar, Users, MessageSquare, Package, Star, 
  Clock, CheckCircle, AlertCircle, XCircle, TrendingUp,
  Activity, Eye, Phone
} from 'lucide-react';

// Type definitions
interface Booking {
  id: number;
  vehicleNumber: string;
  serviceDate: string;
  timeSlot: string;
  mealOption: string;
  status: 'booked' | 'in-progress' | 'completed' | 'cancelled';
  notificationStatus?: string;
  userId?: number;
}

interface Contact {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

interface Review {
  id: number;
  clientName: string;
  rating: number;
  message: string;
  status: 'pending' | 'accepted';
  createdAt: string;
}

interface ServicePackage {
  id: number;
  name: string;
  description: string;
  price: number;
  createdAt: string;
}

interface ApiResponse<T> {
  message: string;
  data: T;
}

interface Stats {
  totalBookings: number;
  totalContacts: number;
  totalPackages: number;
  totalReviews: number;
  averageRating: number;
  bookedCount: number;
  inProgressCount: number;
  completedCount: number;
  cancelledCount: number;
}

interface ChartData {
  name: string;
  value: number;
}

interface MonthlyData {
  month: string;
  bookings: number;
}

interface RatingData {
  rating: string;
  count: number;
}

// Professional Color Palette
const COLORS = {
  primary: '#2563eb', // Blue
  success: '#059669', // Green  
  warning: '#d97706', // Orange
  danger: '#dc2626',  // Red
  info: '#0891b2',    // Cyan
  purple: '#7c3aed',  // Purple
  gray: '#6b7280'     // Gray
};

const STATUS_COLORS = {
  'booked': COLORS.primary,
  'in-progress': COLORS.warning, 
  'completed': COLORS.success,
  'cancelled': COLORS.danger
};

// API Service
const API_BASE_URL = 'http://localhost:3000/api';

const apiService = {
  fetchBookings: (): Promise<Booking[]> => 
    fetch(`${API_BASE_URL}/booking`).then(res => res.json()),
  fetchContacts: (): Promise<ApiResponse<Contact[]>> => 
    fetch(`${API_BASE_URL}/contact`).then(res => res.json()),
  fetchReviews: (): Promise<ApiResponse<Review[]>> => 
    fetch(`${API_BASE_URL}/review`).then(res => res.json()),
  fetchPackages: (): Promise<ApiResponse<ServicePackage[]>> => 
    fetch(`${API_BASE_URL}/package`).then(res => res.json()),
  fetchBookingStats: (): Promise<{
    totalBookings: number;
    booked: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  }> => 
    fetch(`${API_BASE_URL}/booking/stats`).then(res => res.json())
};

// Loading Component
const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center p-4">
    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
  </div>
);

// Error Component
interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => (
  <div className="flex items-center justify-center p-4 text-red-500">
    <AlertCircle className="w-4 h-4 mr-2" />
    <span className="text-sm">Error: {message}</span>
  </div>
);

// Compact Stats Card Component
interface StatsCardProps {
  icon: React.ComponentType<any>;
  title: string;
  value: string | number;
  subtitle?: string;
  color?: keyof typeof COLORS;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  icon: Icon, 
  title, 
  value, 
  subtitle, 
  color = "primary" 
}) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-600 truncate">{title}</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1 truncate">{subtitle}</p>}
        </div>
        <div className="ml-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${COLORS[color]}15` }}
          >
            <Icon className="w-5 h-5" style={{ color: COLORS[color] }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Compact Booking Status Chart
interface BookingStatusChartProps {
  data: ChartData[];
}

const BookingStatusChart: React.FC<BookingStatusChartProps> = ({ data }) => {
  const chartColors = [
    STATUS_COLORS.booked,
    STATUS_COLORS['in-progress'],
    STATUS_COLORS.completed,
    STATUS_COLORS.cancelled
  ];

  if (!data || data.length === 0 || data.every(item => item.value === 0)) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Booking Status</h3>
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          No data available
        </div>
      </div>
    );
  }

  const filteredData = data.filter(item => item.value > 0);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Booking Status</h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={filteredData}
              cx="50%"
              cy="50%"
              innerRadius={25}
              outerRadius={65}
              paddingAngle={2}
              dataKey="value"
            >
              {filteredData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartColors[data.findIndex(d => d.name === entry.name)]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number, name: string) => [`${value}`, name]}
              labelStyle={{ fontSize: '12px' }}
              contentStyle={{ fontSize: '12px', padding: '8px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        {data.map((entry, index) => (
          <div key={entry.name} className="flex items-center text-xs">
            <div 
              className="w-2 h-2 rounded-full mr-1.5 flex-shrink-0" 
              style={{ backgroundColor: chartColors[index] }}
            ></div>
            <span className="text-gray-600 truncate">{entry.name}: {entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Compact Monthly Trend Chart
interface BookingTrendChartProps {
  bookings: Booking[];
}

const BookingTrendChart: React.FC<BookingTrendChartProps> = ({ bookings }) => {
  const getMonthlyBookings = (): MonthlyData[] => {
    if (!bookings || bookings.length === 0) return [];
    
    const monthlyData: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const date = new Date(booking.serviceDate);
      if (isNaN(date.getTime())) return;
      
      const monthKey = date.toLocaleDateString('en', { month: 'short' });
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map(month => ({
      month,
      bookings: monthlyData[month] || 0
    })).slice(-6);
  };

  const chartData = getMonthlyBookings();

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Monthly Trends</h3>
      {chartData.length === 0 ? (
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          No trend data available
        </div>
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                formatter={(value: number) => [`${value} bookings`, 'Bookings']}
                contentStyle={{ fontSize: '12px', padding: '8px' }}
              />
              <Line 
                type="monotone" 
                dataKey="bookings" 
                stroke={COLORS.primary}
                strokeWidth={2}
                dot={{ fill: COLORS.primary, strokeWidth: 2, r: 3 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

// Compact Rating Chart
interface RatingChartProps {
  reviews: Review[];
}

const RatingChart: React.FC<RatingChartProps> = ({ reviews }) => {
  const getRatingDistribution = (): RatingData[] => {
    if (!reviews || reviews.length === 0) return [];
    
    const ratingCounts: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      if (review.rating >= 1 && review.rating <= 5) {
        ratingCounts[review.rating]++;
      }
    });

    return [
      { rating: '5★', count: ratingCounts[5] },
      { rating: '4★', count: ratingCounts[4] },
      { rating: '3★', count: ratingCounts[3] },
      { rating: '2★', count: ratingCounts[2] },
      { rating: '1★', count: ratingCounts[1] }
    ];
  };

  const chartData = getRatingDistribution();
  const ratingColors = [COLORS.success, COLORS.primary, COLORS.warning, '#f97316', COLORS.danger];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Rating Distribution</h3>
      {!reviews || reviews.length === 0 ? (
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          No reviews available
        </div>
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="rating" 
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                formatter={(value: number) => [`${value} reviews`, 'Count']}
                contentStyle={{ fontSize: '12px', padding: '8px' }}
              />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={ratingColors[index]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

// Compact Quick Stats
interface QuickStatsProps {
  stats: Stats;
}

const QuickStats: React.FC<QuickStatsProps> = ({ stats }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
    <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Stats</h3>
    <div className="space-y-2">
      <div className="flex items-center justify-between p-2 bg-green-50 rounded-md">
        <div className="flex items-center">
          <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
          <span className="text-xs font-medium text-green-800">Completed</span>
        </div>
        <span className="text-sm font-bold text-green-700">{stats.completedCount || 0}</span>
      </div>
      
      <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-md">
        <div className="flex items-center">
          <Clock className="w-4 h-4 text-yellow-600 mr-2" />
          <span className="text-xs font-medium text-yellow-800">In Progress</span>
        </div>
        <span className="text-sm font-bold text-yellow-700">{stats.inProgressCount || 0}</span>
      </div>
      
      <div className="flex items-center justify-between p-2 bg-blue-50 rounded-md">
        <div className="flex items-center">
          <Calendar className="w-4 h-4 text-blue-600 mr-2" />
          <span className="text-xs font-medium text-blue-800">New Bookings</span>
        </div>
        <span className="text-sm font-bold text-blue-700">{stats.bookedCount || 0}</span>
      </div>
      
      <div className="flex items-center justify-between p-2 bg-red-50 rounded-md">
        <div className="flex items-center">
          <XCircle className="w-4 h-4 text-red-600 mr-2" />
          <span className="text-xs font-medium text-red-800">Cancelled</span>
        </div>
        <span className="text-sm font-bold text-red-700">{stats.cancelledCount || 0}</span>
      </div>
    </div>
  </div>
);

// Compact Recent Bookings Table
interface RecentBookingsTableProps {
  bookings: Booking[];
  loading: boolean;
}

const RecentBookingsTable: React.FC<RecentBookingsTableProps> = ({ bookings, loading }) => {
  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'booked':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-red-100 text-red-700 border-red-200';
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Recent Bookings</h3>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="overflow-hidden">
          {(!bookings || bookings.length === 0) ? (
            <div className="text-center text-gray-500 py-4 text-sm">
              No bookings available
            </div>
          ) : (
            <div className="space-y-2">
              {bookings.slice(0, 4).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {booking.vehicleNumber || 'N/A'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {booking.serviceDate ? new Date(booking.serviceDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(booking.status || 'unknown')}`}>
                    {booking.status || 'unknown'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Compact Recent Reviews
interface RecentReviewsTableProps {
  reviews: Review[];
  loading: boolean;
}

const RecentReviewsTable: React.FC<RecentReviewsTableProps> = ({ reviews, loading }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
    <h3 className="text-sm font-semibold text-gray-900 mb-3">Recent Reviews</h3>
    {loading ? (
      <LoadingSpinner />
    ) : (
      <div className="space-y-2">
        {(!reviews || reviews.length === 0) ? (
          <div className="text-center text-gray-500 py-4 text-sm">
            No reviews available
          </div>
        ) : (
          reviews.slice(0, 4).map((review) => (
            <div key={review.id} className="flex items-start space-x-2 p-2 bg-gray-50 rounded-md">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {review.clientName ? review.clientName.charAt(0).toUpperCase() : '?'}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">
                  {review.clientName || 'Anonymous'}
                </p>
                <div className="flex items-center mt-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${i < (review.rating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Unknown date'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    )}
  </div>
);

// Performance Metrics Component
interface PerformanceMetricsProps {
  stats: Stats;
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ stats }) => {
  const completionRate = stats.totalBookings > 0 ? 
    ((stats.completedCount / stats.totalBookings) * 100).toFixed(1) : '0';
  
  const cancellationRate = stats.totalBookings > 0 ? 
    ((stats.cancelledCount / stats.totalBookings) * 100).toFixed(1) : '0';

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Performance Metrics</h3>
      <div className="space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-600">Completion Rate</span>
            <span className="text-xs font-semibold text-green-600">{completionRate}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div 
              className="bg-green-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-600">Average Rating</span>
            <span className="text-xs font-semibold text-yellow-600">{stats.averageRating}/5</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div 
              className="bg-yellow-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${(stats.averageRating / 5) * 100}%` }}
            ></div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-600">Cancellation Rate</span>
            <span className="text-xs font-semibold text-red-600">{cancellationRate}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div 
              className="bg-red-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${cancellationRate}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
const DashboardHome: React.FC = () => {
  const [data, setData] = useState<{
    bookings: Booking[];
    contacts: Contact[];
    reviews: Review[];
    packages: ServicePackage[];
  }>({
    bookings: [],
    contacts: [],
    reviews: [],
    packages: []
  });

  const [stats, setStats] = useState<Stats>({
    totalBookings: 0,
    totalContacts: 0,
    totalPackages: 0,
    totalReviews: 0,
    averageRating: 0,
    bookedCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    cancelledCount: 0
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAllData = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        
        const [bookingsRes, contactsRes, reviewsRes, packagesRes, bookingStatsRes] = await Promise.all([
          apiService.fetchBookings().catch(() => [] as Booking[]),
          apiService.fetchContacts().catch(() => ({ data: [] as Contact[] })),
          apiService.fetchReviews().catch(() => ({ data: [] as Review[] })),
          apiService.fetchPackages().catch(() => ({ data: [] as ServicePackage[] })),
          apiService.fetchBookingStats().catch(() => ({
            totalBookings: 0,
            booked: 0,
            inProgress: 0,
            completed: 0,
            cancelled: 0
          }))
        ]);

        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes as any)?.data || [];
        const contacts = contactsRes.data || [];
        const reviews = reviewsRes.data || [];
        const packages = packagesRes.data || [];

        setData({ bookings, contacts, reviews, packages });

        const useBackendStats = bookingStatsRes.totalBookings > 0;
        
        let statusCounts: { [key: string]: number };
        if (useBackendStats) {
          statusCounts = {
            'booked': bookingStatsRes.booked,
            'in-progress': bookingStatsRes.inProgress,
            'completed': bookingStatsRes.completed,
            'cancelled': bookingStatsRes.cancelled
          };
        } else {
          statusCounts = bookings.reduce((acc: { [key: string]: number }, booking) => {
            const status = booking.status || 'booked';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
          }, {});
        }

        const totalRating = reviews.reduce((sum, review) => sum + (review.rating || 0), 0);
        const avgRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : '0';

        setStats({
          totalBookings: useBackendStats ? bookingStatsRes.totalBookings : bookings.length,
          totalContacts: contacts.length,
          totalPackages: packages.length,
          totalReviews: reviews.length,
          averageRating: parseFloat(avgRating),
          bookedCount: statusCounts.booked || statusCounts['booked'] || 0,
          inProgressCount: statusCounts.inProgress || statusCounts['in-progress'] || 0,
          completedCount: statusCounts.completed || 0,
          cancelledCount: statusCounts.cancelled || 0
        });

      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const bookingStatusData: ChartData[] = [
    { name: 'Booked', value: stats.bookedCount },
    { name: 'In Progress', value: stats.inProgressCount },
    { name: 'Completed', value: stats.completedCount },
    { name: 'Cancelled', value: stats.cancelledCount }
  ];

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <ErrorMessage message={error} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3">
      <div className="max-w-7xl mx-auto">
        {/* Compact Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 text-sm">Business overview and analytics</p>
        </div>

        {/* Compact Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <StatsCard
            icon={Calendar}
            title="Total Bookings"
            value={stats.totalBookings}
            subtitle={`${stats.bookedCount} pending`}
            color="primary"
          />
          <StatsCard
            icon={MessageSquare}
            title="Messages"
            value={stats.totalContacts}
            subtitle="Customer inquiries"
            color="success"
          />
          <StatsCard
            icon={Package}
            title="Packages"
            value={stats.totalPackages}
            subtitle="Available services"
            color="purple"
          />
          <StatsCard
            icon={Star}
            title="Avg Rating"
            value={stats.averageRating}
            subtitle={`${stats.totalReviews} reviews`}
            color="warning"
          />
        </div>

        {/* Charts Grid - More Compact */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <BookingStatusChart data={bookingStatusData} />
          <BookingTrendChart bookings={data.bookings} />
          <RatingChart reviews={data.reviews} />
          <QuickStats stats={stats} />
        </div>

        {/* Bottom Section - More Compact */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <RecentBookingsTable bookings={data.bookings} loading={loading} />
          <RecentReviewsTable reviews={data.reviews} loading={loading} />
          <PerformanceMetrics stats={stats} />
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;