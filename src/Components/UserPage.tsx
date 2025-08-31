import { useState, useEffect } from 'react';
import { Users, Eye, Calendar, Phone, Mail, Award, Trash2, Edit, X, User, Car, Clock, UtensilsCrossed, Search, Filter, AlertCircle, Loader } from 'lucide-react';

// Type definitions
interface UserType {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'staff' | 'admin';
  loyaltyPoints: number;
  createdAt: string;
  updatedAt: string;
}

interface BookingType {
  id: number;
  userId: number;
  vehicleNumber: string;
  serviceDate: string;
  timeSlot: string;
  mealOption: 'breakfast' | 'lunch' | 'none';
  mealItemName: string | null;
  mealQuantity: number | null;
  status: 'booked' | 'in-progress' | 'completed' | 'cancelled';
  email: string;
  createdAt: string;
  notificationStatus?: string;
}

interface ApiResponse {
  success: boolean;
  data?: UserType[];
  message?: string;
}

interface ApiError {
  message: string;
}

const UserPage: React.FC = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [userBookings, setUserBookings] = useState<BookingType[]>([]);
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showBookingsModal, setShowBookingsModal] = useState<boolean>(false);
  const [bookingsLoading, setBookingsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [error, setError] = useState<string>('');

  const API_BASE_URL = 'http://localhost:3000/api';

  // Fetch all users from backend
  const fetchUsers = async (): Promise<void> => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE_URL}/users`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: ApiResponse = await response.json();
      
      if (result.success) {
        setUsers(result.data || []);
      } else {
        setError(result.message || 'Failed to fetch users');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect to server';
      setError(errorMessage);
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user bookings from backend
  const fetchUserBookings = async (userId: number): Promise<void> => {
    try {
      setBookingsLoading(true);
      const response = await fetch(`${API_BASE_URL}/booking`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const bookings: BookingType[] = await response.json();
      const userSpecificBookings = bookings.filter((booking: BookingType) => booking.userId === userId);
      setUserBookings(userSpecificBookings);
    } catch (err) {
      console.error('Error fetching user bookings:', err);
      setUserBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Delete user
  const handleDeleteUser = async (userId: number): Promise<void> => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result: ApiResponse = await response.json();
        
        if (result.success) {
          setUsers(users.filter((user: UserType) => user.id !== userId));
        } else {
          alert(result.message || 'Failed to delete user');
        }
      } catch (err) {
        console.error('Error deleting user:', err);
        alert('Failed to delete user. Please try again.');
      }
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleViewUser = (user: UserType): void => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleViewBookings = (user: UserType): void => {
    setSelectedUser(user);
    setShowBookingsModal(true);
    fetchUserBookings(user.id);
  };

  const getRoleColor = (role: string | undefined): string => {
    switch (role?.toLowerCase()) {
      case 'admin': return 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-red-200';
      case 'staff': return 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border-blue-200';
      case 'customer': return 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-200';
      default: return 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string | undefined): string => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-200';
      case 'in-progress': return 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border-yellow-200';
      case 'booked': return 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border-blue-200';
      case 'cancelled': return 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-red-200';
      default: return 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string | undefined): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Filter users based on search and role
  const filteredUsers: UserType[] = users.filter((user: UserType) => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.phone?.includes(searchTerm);
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-gradient-to-br from-blue-400/5 via-purple-400/5 to-pink-400/5 rounded-full blur-3xl animate-pulse"></div>
        </div>
        <div className="flex items-center justify-center h-64 relative z-10">
          <div className="backdrop-blur-md bg-white/70 rounded-2xl p-8 border border-white/20 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full"></div>
              <span className="text-lg text-slate-700 font-medium">Loading users...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
      {/* Sophisticated Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-gradient-to-br from-blue-400/5 via-purple-400/5 to-pink-400/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-gradient-to-br from-indigo-400/5 via-blue-400/5 to-cyan-400/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-gradient-to-br from-purple-400/5 via-pink-400/5 to-rose-400/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        
        {/* Geometric patterns */}
        <div className="absolute top-20 right-20 w-2 h-2 bg-blue-300 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
        <div className="absolute top-40 right-40 w-1 h-1 bg-purple-300 rounded-full animate-ping" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute bottom-40 left-20 w-3 h-3 bg-pink-300 rounded-full animate-ping" style={{animationDelay: '2.5s'}}></div>
      </div>

      {/* Modern Header */}
      <div className="mb-6 relative z-10">
        <div className="backdrop-blur-md bg-white/70 rounded-2xl p-6 border border-white/20 shadow-xl animate-fade-in-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 mb-1">Customer Management</h1>
                <p className="text-slate-600 text-sm">Manage users and view their booking history</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Live</span>
              </div>
              <span>•</span>
              <span>{users.length} users</span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-4 backdrop-blur-md bg-red-50/80 border border-red-200 rounded-xl p-4 flex items-center gap-3 animate-slide-in-right shadow-lg relative z-10">
          <div className="p-1 bg-red-100 rounded-lg">
            <AlertCircle className="text-red-600 w-4 h-4" />
          </div>
          <span className="text-red-700 text-sm font-medium flex-1">{error}</span>
          <button 
            onClick={() => setError('')}
            className="text-red-500 hover:text-red-700 transition-colors duration-200 p-1 hover:bg-red-100 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
          <button 
            onClick={fetchUsers}
            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm font-medium transition-colors duration-200"
          >
            Retry
          </button>
        </div>
      )}

      <style>{`
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(100px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-slide-in-right { animation: slide-in-right 0.6s ease-out; }
        .animate-fade-in-up { animation: fade-in-up 0.5s ease-out; }
        .animate-scale-in { animation: scale-in 0.4s ease-out; }
      `}</style>

      {/* Search and Filters */}
      <div className="mb-6 relative z-10">
        <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg animate-fade-in-up" style={{animationDelay: '0.1s'}}>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                className="w-full bg-slate-50/80 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <select
                className="bg-slate-50/80 border border-slate-200 rounded-lg pl-10 pr-8 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="customer">Customers</option>
                <option value="staff">Staff</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="backdrop-blur-md bg-white/70 rounded-xl border border-white/20 shadow-lg relative z-10 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
        {filteredUsers.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="p-4 bg-slate-100/50 rounded-2xl mb-4 inline-block">
              <Users className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-slate-700">No users found</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {searchTerm || filterRole !== 'all' ? 'Try adjusting your search or filter criteria.' : 'No users available.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-200/50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Loyalty Points
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/30">
                {filteredUsers.map((user: UserType, index) => (
                  <tr key={user.id} className="hover:bg-white/30 transition-all duration-300 animate-fade-in-up" style={{animationDelay: `${index * 0.05}s`}}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center border border-blue-200/30">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-slate-800">{user.name || 'N/A'}</div>
                          <div className="text-xs text-slate-500">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-700 flex items-center mb-1">
                        <Mail className="h-3 w-3 mr-2 text-slate-400" />
                        {user.email || 'N/A'}
                      </div>
                      <div className="text-sm text-slate-600 flex items-center">
                        <Phone className="h-3 w-3 mr-2 text-slate-400" />
                        {user.phone || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${getRoleColor(user.role)}`}>
                        {user.role || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-slate-700">
                        <Award className="h-4 w-4 mr-2 text-yellow-500" />
                        <span className="font-medium">{user.loyaltyPoints || 0}</span>
                        <span className="text-xs text-slate-500 ml-1">pts</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200 transform hover:scale-110"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleViewBookings(user)}
                          className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-all duration-200 transform hover:scale-110"
                          title="View Bookings"
                        >
                          <Calendar className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-all duration-200 transform hover:scale-110"
                          title="Delete User"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-7 z-50 animate-fade-in-up pt-20">
          <div className="backdrop-blur-md bg-white/90 rounded-2xl border border-white/20 shadow-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">User Details</h2>
              <button
                onClick={() => setShowUserModal(false)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100/50 transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-center pb-6 border-b border-slate-200/50">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-200/30">
                  <User className="h-10 w-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{selectedUser.name || 'N/A'}</h3>
                <span className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full border ${getRoleColor(selectedUser.role)}`}>
                  {selectedUser.role || 'N/A'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center p-4 bg-gradient-to-r from-slate-50/50 to-slate-100/50 rounded-xl border border-slate-200/30">
                  <Mail className="h-5 w-5 text-slate-500 mr-3 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 font-medium">Email</p>
                    <p className="font-semibold text-slate-800 truncate">{selectedUser.email || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-gradient-to-r from-slate-50/50 to-slate-100/50 rounded-xl border border-slate-200/30">
                  <Phone className="h-5 w-5 text-slate-500 mr-3 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 font-medium">Phone</p>
                    <p className="font-semibold text-slate-800">{selectedUser.phone || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-gradient-to-r from-yellow-50/50 to-yellow-100/50 rounded-xl border border-yellow-200/30">
                  <Award className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-yellow-600 font-medium">Loyalty Points</p>
                    <p className="font-bold text-slate-800">{selectedUser.loyaltyPoints || 0} points</p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-gradient-to-r from-blue-50/50 to-blue-100/50 rounded-xl border border-blue-200/30">
                  <Calendar className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-blue-600 font-medium">Member Since</p>
                    <p className="font-semibold text-slate-800">{formatDate(selectedUser.createdAt)}</p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-gradient-to-r from-purple-50/50 to-purple-100/50 rounded-xl border border-purple-200/30">
                  <Edit className="h-5 w-5 text-purple-600 mr-3 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-purple-600 font-medium">Last Updated</p>
                    <p className="font-semibold text-slate-800">{formatDate(selectedUser.updatedAt)}</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex space-x-3">
                <button
                  onClick={() => {
                    setShowUserModal(false);
                    handleViewBookings(selectedUser);
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm flex items-center justify-center"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  View Bookings
                </button>
                <button
                  onClick={() => setShowUserModal(false)}
                  className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100/50 transition-all duration-300 font-medium text-sm"
                >
                  Close.
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bookings Modal */}
      {showBookingsModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in-up">
          <div className="backdrop-blur-md bg-white/90 rounded-2xl border border-white/20 shadow-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Booking History</h2>
                <p className="text-slate-600 text-sm">{selectedUser.name}'s bookings</p>
              </div>
              <button
                onClick={() => setShowBookingsModal(false)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100/50 transition-all duration-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {bookingsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="backdrop-blur-md bg-white/70 rounded-2xl p-8 border border-white/20 shadow-xl">
                  <div className="flex items-center space-x-3">
                    <div className="animate-spin w-6 h-6 border-3 border-blue-500 border-t-transparent rounded-full"></div>
                    <span className="text-slate-700 font-medium">Loading bookings...</span>
                  </div>
                </div>
              </div>
            ) : userBookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="p-4 bg-slate-100/50 rounded-2xl mb-4 inline-block">
                  <Calendar className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">No bookings found</h3>
                <p className="text-sm text-slate-600">This user hasn't made any bookings yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userBookings.map((booking: BookingType, index) => (
                  <div key={booking.id} className="backdrop-blur-md bg-white/50 border border-slate-200/50 rounded-xl p-5 hover:bg-white/70 hover:shadow-md transition-all duration-300 animate-fade-in-up" style={{animationDelay: `${index * 0.05}s`}}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-3">
                          <div className="flex items-center bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg px-3 py-1 border border-blue-200/50">
                            <Car className="h-4 w-4 text-blue-600 mr-2" />
                            <span className="font-semibold text-slate-800 text-sm">{booking.vehicleNumber}</span>
                          </div>
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(booking.status)}`}>
                            {booking.status}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="flex items-center text-sm text-slate-600 bg-slate-50/50 rounded-lg p-2">
                            <Calendar className="h-4 w-4 mr-2 text-slate-500" />
                            <span className="font-medium">{formatDate(booking.serviceDate)}</span>
                          </div>
                          <div className="flex items-center text-sm text-slate-600 bg-slate-50/50 rounded-lg p-2">
                            <Clock className="h-4 w-4 mr-2 text-slate-500" />
                            <span className="font-medium">{booking.timeSlot}</span>
                          </div>
                          {booking.mealOption && booking.mealOption !== 'none' && (
                            <>
                              <div className="flex items-center text-sm text-slate-600 bg-green-50/50 rounded-lg p-2">
                                <UtensilsCrossed className="h-4 w-4 mr-2 text-green-600" />
                                <span className="font-medium capitalize">{booking.mealOption}</span>
                              </div>
                              {booking.mealItemName && (
                                <div className="text-sm text-slate-600 bg-green-50/50 rounded-lg p-2">
                                  <span className="font-medium">{booking.mealItemName}</span>
                                  <span className="text-xs text-slate-500 ml-1">(Qty: {booking.mealQuantity || 1})</span>
                                </div>
                              )}
                            </>
                          )}
                          <div className="flex items-center text-sm text-slate-600 bg-slate-50/50 rounded-lg p-2 md:col-span-2">
                            <Mail className="h-4 w-4 mr-2 text-slate-500 flex-shrink-0" />
                            <span className="font-medium truncate">{booking.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-xs text-slate-500 ml-4 bg-slate-50/50 rounded-lg p-3">
                        <p className="font-medium mb-1">Booking #{booking.id}</p>
                        <p>Created: {formatDateTime(booking.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-6 flex justify-end">
              <button
                onClick={() => setShowBookingsModal(false)}
                className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100/50 transition-all duration-300 font-medium text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPage