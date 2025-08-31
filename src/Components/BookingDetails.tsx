import { useState, useEffect } from 'react';
import { Calendar, Car, Users, CheckCircle, XCircle, AlertCircle, Play, RefreshCw, Search, Filter, Edit, Trash2, TrendingUp, BarChart3, Clock, User, Utensils, Eye, Info, Phone, Mail } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Type definitions
interface Booking {
  id: number;
  vehicleNumber: string;
  serviceDate: string;
  timeSlot: string;
  mealOption: 'breakfast' | 'lunch' | 'none';
  mealItemName: string | null;
  mealQuantity: number | null;
  status: 'booked' | 'in-progress' | 'completed' | 'cancelled';
  userId: number;
  createdAt?: string;
  updatedAt?: string;
}

interface BookingStats {
  totalBookings: number;
  booked: number;
  inProgress: number;
  completed: number;
  cancelled: number;
}

type BookingStatus = 'booked' | 'in-progress' | 'completed' | 'cancelled';

const BookingDetails = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<BookingStats>({
    totalBookings: 0,
    booked: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [detailsBooking, setDetailsBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [clientIdFilter, setClientIdFilter] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');

  const API_BASE_URL = 'http://localhost:3000/api/booking';

  // Fetch booking statistics - Fixed endpoint
  const fetchStats = async (): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/summary`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: BookingStats = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Failed to load statistics. Please check if the backend server is running.');
    }
  };

  // Fetch all bookings
  const fetchBookings = async (): Promise<void> => {
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const bookingsData = Array.isArray(data) ? data : data.data || [];
      setBookings(bookingsData);
      setFilteredBookings(bookingsData);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load bookings. Please check if the backend server is running.');
    }
  };

  // Update booking status
  const updateBookingStatus = async (bookingId: number, newStatus: BookingStatus): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Refresh data after update
      await Promise.all([fetchBookings(), fetchStats()]);
      setSelectedBooking(null);
    } catch (err) {
      console.error('Error updating booking status:', err);
      setError('Failed to update booking status. Please try again.');
    }
  };

  // Delete booking
  const deleteBooking = async (bookingId: number): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this booking?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${bookingId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Refresh data after deletion
      await Promise.all([fetchBookings(), fetchStats()]);
    } catch (err) {
      console.error('Error deleting booking:', err);
      setError('Failed to delete booking. Please try again.');
    }
  };

  // Filter bookings based on search and filters
  useEffect(() => {
    let filtered = bookings;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(booking =>
        booking.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.mealItemName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.id.toString().includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === statusFilter);
    }

    // Client ID filter
    if (clientIdFilter) {
      filtered = filtered.filter(booking => 
        booking.userId.toString() === clientIdFilter
      );
    }

    // Date filter
    if (dateFilter) {
      filtered = filtered.filter(booking => 
        booking.serviceDate === dateFilter
      );
    }

    setFilteredBookings(filtered);
  }, [bookings, searchTerm, statusFilter, clientIdFilter, dateFilter]);

  // Load data on component mount
  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchBookings(), fetchStats()]);
      } catch (err) {
        setError('Failed to load dashboard data. Please ensure the backend server is running on http://localhost:3000');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Refresh data
  const refreshData = async (): Promise<void> => {
    setError(null);
    try {
      await Promise.all([fetchBookings(), fetchStats()]);
    } catch (err) {
      setError('Failed to refresh data');
    }
  };

  // Clear all filters
  const clearFilters = (): void => {
    setSearchTerm('');
    setStatusFilter('all');
    setClientIdFilter('');
    setDateFilter('');
  };

  const getStatusIcon = (status: BookingStatus) => {
    switch (status) {
      case 'booked':
        return <Calendar className="h-3 w-3 text-blue-500" />;
      case 'in-progress':
        return <Play className="h-3 w-3 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-3 w-3 text-red-500" />;
      default:
        return <AlertCircle className="h-3 w-3 text-gray-500" />;
    }
  };

  const getStatusColor = (status: BookingStatus): string => {
    switch (status) {
      case 'booked':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string): string => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate additional metrics from real data
  const todayBookings = bookings.filter(booking => {
    const today = new Date().toISOString().split('T')[0];
    return booking.serviceDate === today;
  }).length;

  const upcomingBookings = bookings.filter(booking => {
    const bookingDate = new Date(booking.serviceDate);
    const today = new Date();
    return bookingDate > today && booking.status !== 'cancelled';
  }).length;

  // Prepare chart data from real booking data
  const pieChartData = [
    { name: 'Booked', value: stats.booked, color: '#3B82F6' },
    { name: 'In Progress', value: stats.inProgress, color: '#F59E0B' },
    { name: 'Completed', value: stats.completed, color: '#10B981' },
    { name: 'Cancelled', value: stats.cancelled, color: '#EF4444' },
  ].filter(item => item.value > 0);

  const barChartData = [
    { name: 'Booked', count: stats.booked, fill: '#3B82F6' },
    { name: 'In Progress', count: stats.inProgress, fill: '#F59E0B' },
    { name: 'Completed', count: stats.completed, fill: '#10B981' },
    { name: 'Cancelled', count: stats.cancelled, fill: '#EF4444' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-3" />
          <p className="text-gray-600 text-sm">Loading dashboard...</p>
          <p className="text-gray-500 text-xs mt-1">Connecting to backend server...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-3">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header - Reduced size */}
        <div className="animate-fade-in">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Booking Management Dashboard
              </h1>
              <p className="text-gray-600 text-sm mt-1">Real-time booking management and analytics</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={refreshData}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-3 py-2 text-sm rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Error Message - Smaller */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm rounded-lg flex justify-between items-center animate-slide-down">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Statistics Cards - Smaller */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { title: 'Total Bookings', value: stats.totalBookings, icon: Users, color: 'from-blue-400 to-blue-500' },
            { title: 'Booked', value: stats.booked, icon: Calendar, color: 'from-blue-400 to-blue-500' },
            { title: 'In Progress', value: stats.inProgress, icon: Play, color: 'from-yellow-400 to-yellow-500' },
            { title: 'Completed', value: stats.completed, icon: CheckCircle, color: 'from-green-400 to-green-500' },
          ].map((stat, index) => (
            <div
              key={stat.title}
              className="bg-white rounded-lg shadow-md p-3 border border-gray-100 transform hover:scale-105 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">{stat.title}</p>
                  <p className="text-lg font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-2 rounded-lg bg-gradient-to-r ${stat.color}`}>
                  <stat.icon className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section - Smaller */}
        {stats.totalBookings > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Pie Chart */}
            <div className="bg-white rounded-lg shadow-md p-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="h-4 w-4 text-blue-500" />
                <h3 className="text-sm font-semibold text-gray-900">Status Distribution</h3>
              </div>
              {pieChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={800}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-500">
                  <p className="text-sm">No data available for chart</p>
                </div>
              )}
            </div>

            {/* Bar Chart */}
            <div className="bg-white rounded-lg shadow-md p-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="h-4 w-4 text-blue-500" />
                <h3 className="text-sm font-semibold text-gray-900">Booking Counts by Status</h3>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={10} />
                  <YAxis fontSize={10} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[3, 3, 0, 0]} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Filters - Smaller */}
        <div className="bg-white rounded-lg shadow-md border border-gray-100 p-3 animate-fade-in">
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filter Bookings
            </h2>
            <button
              onClick={clearFilters}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <div className="relative">
              <Search className="h-3 w-3 text-gray-400 absolute left-2 top-2.5" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-full border border-gray-300 rounded-md px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'all')}
              className="w-full border border-gray-300 rounded-md px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            >
              <option value="all">All Status</option>
              <option value="booked">Booked</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <input
              type="text"
              placeholder="Client ID"
              value={clientIdFilter}
              onChange={(e) => setClientIdFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="mt-2 flex items-center gap-4 text-xs text-gray-600">
            <span>Showing {filteredBookings.length} of {bookings.length} bookings</span>
            {(searchTerm || statusFilter !== 'all' || clientIdFilter || dateFilter) && (
              <span className="text-blue-600">• Filters applied</span>
            )}
          </div>
        </div>

        {/* Bookings Table - Smaller */}
        <div className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden animate-fade-in">
          <div className="px-3 py-2 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">All Bookings</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Booking Details</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Service Info</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Meal Details</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-gray-500 text-sm">
                      {bookings.length === 0 ? 'No bookings found. Create your first booking!' : 'No bookings match your filters'}
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking, index) => (
                    <tr 
                      key={booking.id} 
                      className="hover:bg-gray-50 transition-colors animate-fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <td className="px-3 py-3">
                        <div className="flex items-start gap-2">
                          <Car className="h-4 w-4 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-xs font-medium text-gray-900">#{booking.id}</div>
                            <div className="text-xs text-gray-600">{booking.vehicleNumber}</div>
                            {booking.createdAt && (
                              <div className="text-xs text-gray-500">
                                {formatDateTime(booking.createdAt)}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3 text-gray-400" />
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            #{booking.userId}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="space-y-1">
                          <div className="text-xs text-gray-900 flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-gray-400" />
                            {formatDate(booking.serviceDate)}
                          </div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-gray-400" />
                            {booking.timeSlot}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {booking.mealOption === 'none' ? (
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Utensils className="h-3 w-3 text-gray-300" />
                            No meal requested
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="text-xs font-medium capitalize flex items-center gap-1">
                              <Utensils className="h-3 w-3 text-gray-400" />
                              {booking.mealOption}
                            </div>
                            {booking.mealItemName && (
                              <div className="text-xs text-gray-500 ml-4">
                                {booking.mealItemName} × {booking.mealQuantity}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          <span className="ml-1 capitalize">{booking.status.replace('-', ' ')}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setDetailsBooking(booking)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title="Update Status"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => deleteBooking(booking.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title="Delete Booking"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Booking Details Modal - Smaller */}
      {detailsBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-lg p-5 w-full max-w-xl max-h-[90vh] overflow-y-auto transform scale-100 animate-scale-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Info className="h-4 w-4 text-blue-500" />
                Booking Details
              </h3>
              <button
                onClick={() => setDetailsBooking(null)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
            
            {/* Booking Overview */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 mb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-100 rounded-lg">
                    <Car className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Booking ID</p>
                    <p className="text-sm font-semibold text-gray-900">#{detailsBooking.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-100 rounded-lg">
                    <Calendar className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Service Date</p>
                    <p className="text-sm font-semibold text-gray-900">{formatDate(detailsBooking.serviceDate)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Information */}
            <div className="space-y-4">
              {/* Vehicle & Service Information */}
              <div className="border border-gray-200 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Car className="h-3 w-3 text-gray-600" />
                  Vehicle & Service Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-600">Vehicle Number:</span>
                    <span className="ml-2 font-medium">{detailsBooking.vehicleNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Time Slot:</span>
                    <span className="ml-2 font-medium">{detailsBooking.timeSlot}</span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-gray-600">Status:</span>
                    <span className={`ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(detailsBooking.status)}`}>
                      {getStatusIcon(detailsBooking.status)}
                      <span className="ml-1 capitalize">{detailsBooking.status.replace('-', ' ')}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Client Information */}
              <div className="border border-gray-200 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <User className="h-3 w-3 text-gray-600" />
                  Client Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-600">Client ID:</span>
                    <span className="ml-2 font-medium">#{detailsBooking.userId}</span>
                  </div>
                </div>
              </div>

              {/* Meal Information */}
              {detailsBooking.mealOption !== 'none' && (
                <div className="border border-gray-200 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <Utensils className="h-3 w-3 text-gray-600" />
                    Meal Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-600">Meal Option:</span>
                      <span className="ml-2 font-medium capitalize">{detailsBooking.mealOption}</span>
                    </div>
                    {detailsBooking.mealItemName && (
                      <>
                        <div>
                          <span className="text-gray-600">Meal Item:</span>
                          <span className="ml-2 font-medium">{detailsBooking.mealItemName}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Quantity:</span>
                          <span className="ml-2 font-medium">{detailsBooking.mealQuantity}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="border border-gray-200 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Clock className="h-3 w-3 text-gray-600" />
                  Booking Timeline
                </h4>
                <div className="space-y-1 text-xs">
                  {detailsBooking.createdAt && (
                    <div>
                      <span className="text-gray-600">Created:</span>
                      <span className="ml-2 font-medium">{formatDateTime(detailsBooking.createdAt)}</span>
                    </div>
                  )}
                  {detailsBooking.updatedAt && (
                    <div>
                      <span className="text-gray-600">Last Updated:</span>
                      <span className="ml-2 font-medium">{formatDateTime(detailsBooking.updatedAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-200">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setDetailsBooking(null);
                    setSelectedBooking(detailsBooking);
                  }}
                  className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 text-xs rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Edit className="h-3 w-3" />
                  Update Status
                </button>
                <button
                  onClick={() => {
                    setDetailsBooking(null);
                    deleteBooking(detailsBooking.id);
                  }}
                  className="flex items-center gap-1 bg-red-600 text-white px-3 py-1.5 text-xs rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
              <button
                onClick={() => setDetailsBooking(null)}
                className="px-3 py-1.5 text-xs text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Modal - Smaller */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-lg p-4 w-full max-w-md transform scale-100 animate-scale-up">
            <h3 className="text-md font-semibold text-gray-900 mb-3">
              Update Booking Status
            </h3>
            
            {/* Booking Details */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg space-y-1">
              <div className="flex items-center gap-2">
                <Car className="h-3 w-3 text-gray-500" />
                <span className="text-xs text-gray-600">Booking #{selectedBooking.id} - {selectedBooking.vehicleNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-3 w-3 text-gray-500" />
                <span className="text-xs text-gray-600">Client: #{selectedBooking.userId}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3 text-gray-500" />
                <span className="text-xs text-gray-600">{formatDate(selectedBooking.serviceDate)} at {selectedBooking.timeSlot}</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle className="h-3 w-3 text-gray-500" />
                <span className="text-xs text-gray-600">Current Status: 
                  <span className="ml-1 capitalize font-medium">{selectedBooking.status.replace('-', ' ')}</span>
                </span>
              </div>
            </div>

            {/* Status Options */}
            <div className="space-y-2 mb-4">
              <p className="text-xs font-medium text-gray-700">Select new status:</p>
              {(['booked', 'in-progress', 'completed', 'cancelled'] as BookingStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => updateBookingStatus(selectedBooking.id, status)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-all hover:scale-[1.02] ${
                    selectedBooking.status === status
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  }`}
                  disabled={selectedBooking.status === status}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {getStatusIcon(status)}
                      <span className="ml-2 capitalize text-xs font-medium">{status.replace('-', ' ')}</span>
                    </div>
                    {selectedBooking.status === status && (
                      <span className="text-xs text-blue-600 font-medium">Current</span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-3 py-1.5 text-xs text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes scale-up {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        
        .animate-slide-down {
          animation: slide-down 0.3s ease-out forwards;
        }
        
        .animate-scale-up {
          animation: scale-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default BookingDetails;