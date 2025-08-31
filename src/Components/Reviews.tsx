import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Star, 
  MessageSquare, 
  User, 
  Edit, 
  Trash2, 
  Check, 
  Clock, 
  X, 
  Plus,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  Calendar,
  BarChart3,
  TrendingUp,
  Save
} from 'lucide-react';

// ============= DATA STRUCTURES & TYPES =============

interface ClientMessage {
  id: number;
  clientName: string;
  rating: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

interface FormData {
  clientName: string;
  rating: number;
  message: string;
}

interface FilterOptions {
  status: 'all' | 'pending' | 'accepted' | 'rejected';
  rating: 'all' | '5' | '4' | '3' | '2' | '1';
  sortBy: 'newest' | 'oldest' | 'rating-high' | 'rating-low';
}

// ============= CUSTOM HOOKS =============

const useClientMessageAPI = () => {
  const baseURL = 'http://localhost:3000/api/review';

  const apiRef = useRef({
    fetchMessages: async () => {
      const response = await fetch(`${baseURL}/`, {
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    },

    createMessage: async (data: FormData) => {
      const response = await fetch(`${baseURL}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    },

    updateMessage: async (id: number, data: Partial<ClientMessage>) => {
      const response = await fetch(`${baseURL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    },

    deleteMessage: async (id: number) => {
      const response = await fetch(`${baseURL}/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    }
  });

  return apiRef.current;
};

const useReviewsState = () => {
  const [reviews, setReviews] = useState<ClientMessage[]>([]);
  const [selectedReview, setSelectedReview] = useState<ClientMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    status: 'all',
    rating: 'all',
    sortBy: 'newest'
  });

  return {
    reviews, setReviews,
    selectedReview, setSelectedReview,
    loading, setLoading,
    error, setError,
    editingId, setEditingId,
    searchTerm, setSearchTerm,
    isCreating, setIsCreating,
    isEditing, setIsEditing,
    showCreateModal, setShowCreateModal,
    filters, setFilters,
  };
};

// ============= UI COMPONENTS =============

const StatusBadge: React.FC<{ status: ClientMessage['status'] }> = ({ status }) => {
  const statusConfig = {
    pending: { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
    accepted: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle },
    rejected: { color: 'bg-rose-100 text-rose-700 border-rose-200', icon: X }
  };
  
  const config = statusConfig[status];
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${config.color}`}>
      <Icon className="w-3 h-3" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const StarRating: React.FC<{ 
  rating: number; 
  onChange?: (rating: number) => void; 
  readonly?: boolean;
  size?: 'sm' | 'md';
}> = ({ rating, onChange, readonly = false, size = 'sm' }) => {
  const sizeClasses = { sm: 'w-4 h-4', md: 'w-5 h-5' };
  
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClasses[size]} transition-all duration-200 ${
            star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'
          } ${!readonly ? 'cursor-pointer hover:text-yellow-300 hover:scale-110' : ''}`}
          onClick={() => !readonly && onChange?.(star)}
        />
      ))}
    </div>
  );
};

// Create Modal Component
const CreateReviewModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  formData: FormData;
  onChange: (data: Partial<FormData>) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  isEditing: boolean;
}> = ({ isOpen, onClose, formData, onChange, onSubmit, loading, isEditing }) => {
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 w-full max-w-md border border-white/20 shadow-2xl animate-scale-in">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl">
              {isEditing ? <Edit className="w-5 h-5 text-white" /> : <Plus className="w-5 h-5 text-white" />}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                {isEditing ? 'Edit Review' : 'Add New Review'}
              </h3>
              <p className="text-sm text-slate-600">
                {isEditing ? 'Update review details' : 'Create a new customer review'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 transition-colors duration-200 p-2 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Client Name *
            </label>
            <input
              type="text"
              value={formData.clientName}
              onChange={(e) => onChange({ clientName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all duration-300"
              placeholder="Enter client name"
              required
            />
          </div>

          <div className="animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Rating *
            </label>
            <div className="flex items-center gap-3">
              <StarRating 
                rating={formData.rating} 
                onChange={(rating) => onChange({ rating })}
                size="md"
              />
              <span className="text-sm font-medium text-slate-700">({formData.rating}/5)</span>
            </div>
          </div>

          <div className="animate-fade-in-up" style={{animationDelay: '0.3s'}}>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Review Message *
            </label>
            <textarea
              value={formData.message}
              onChange={(e) => onChange({ message: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none resize-none transition-all duration-300"
              rows={4}
              placeholder="Enter review message..."
              required
            />
          </div>

          <div className="flex gap-3 pt-4 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 font-semibold transition-all duration-300 transform hover:scale-105 shadow-md text-sm flex-1"
            >
              <Save className="w-4 h-4" />
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></div>
                  Saving...
                </span>
              ) : (
                isEditing ? 'Update Review' : 'Create Review'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============= MAIN COMPONENT =============

export default function RedesignedReviewsManagement() {
  const api = useClientMessageAPI();
  const {
    reviews, setReviews,
    selectedReview, setSelectedReview,
    loading, setLoading,
    error, setError,
    editingId, setEditingId,
    searchTerm, setSearchTerm,
    isCreating, setIsCreating,
    isEditing, setIsEditing,
    showCreateModal, setShowCreateModal,
    filters, setFilters,
  } = useReviewsState();

  const [formData, setFormData] = useState<FormData>({
    clientName: '',
    rating: 5,
    message: ''
  });

  const hasLoadedRef = useRef(false);

  const processedReviews = useMemo(() => {
    let filtered = reviews.filter(review => {
      const matchesSearch = review.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           review.message.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filters.status === 'all' || review.status === filters.status;
      const matchesRating = filters.rating === 'all' || review.rating.toString() === filters.rating;
      
      return matchesSearch && matchesStatus && matchesRating;
    });

    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'rating-high':
          return b.rating - a.rating;
        case 'rating-low':
          return a.rating - b.rating;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [reviews, searchTerm, filters]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const pending = reviews.filter(r => r.status === 'pending').length;
    const accepted = reviews.filter(r => r.status === 'accepted').length;
    const rejected = reviews.filter(r => r.status === 'rejected').length;
    const avgRating = total > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : '0';
    
    return { total, pending, accepted, rejected, avgRating };
  }, [reviews]);

  const fetchReviews = useCallback(async () => {
    if (hasLoadedRef.current) return;
    
    setLoading(true);
    try {
      const result = await api.fetchMessages();
      let reviewsData;
      if (result.data && Array.isArray(result.data)) {
        reviewsData = result.data;
      } else if (Array.isArray(result)) {
        reviewsData = result;
      } else {
        reviewsData = [];
      }
      
      setReviews(reviewsData);
      setError('');
      hasLoadedRef.current = true;
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to fetch reviews');
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingId) {
        const updateData = {
          clientName: formData.clientName,
          rating: formData.rating,
          message: formData.message
        };
        
        await api.updateMessage(editingId, updateData);
        
        setReviews(prev => prev.map(review => 
          review.id === editingId 
            ? { ...review, ...updateData, updatedAt: new Date().toISOString() }
            : review
        ));
        
        if (selectedReview && selectedReview.id === editingId) {
          setSelectedReview({ ...selectedReview, ...updateData, updatedAt: new Date().toISOString() });
        }
      } else {
        const result = await api.createMessage(formData);
        let newReview;
        if (result.data) {
          newReview = result.data;
        } else {
          newReview = result;
        }
        
        setReviews(prev => [newReview, ...prev]);
      }
      
      setFormData({ clientName: '', rating: 5, message: '' });
      setEditingId(null);
      setIsCreating(false);
      setIsEditing(false);
      setShowCreateModal(false);
      setError('');
    } catch (err: any) {
      console.error('Submit error:', err);
      setError(err.message || 'Failed to save review');
    } finally {
      setLoading(false);
    }
  }, [formData, editingId, api, selectedReview]);

  const handleEdit = useCallback((review: ClientMessage) => {
    setFormData({
      clientName: review.clientName,
      rating: review.rating,
      message: review.message
    });
    setEditingId(review.id);
    setIsEditing(true);
    setShowCreateModal(true);
  }, []);

  const handleDelete = useCallback(async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    
    setLoading(true);
    try {
      await api.deleteMessage(id);
      setReviews(prev => prev.filter(review => review.id !== id));
      if (selectedReview && selectedReview.id === id) {
        setSelectedReview(null);
      }
      setError('');
    } catch (err: any) {
      console.error('Delete error:', err);
      setError(err.message || 'Failed to delete review');
    } finally {
      setLoading(false);
    }
  }, [api, selectedReview]);

  const handleStatusChange = useCallback(async (id: number, status: ClientMessage['status']) => {
    setLoading(true);
    try {
      await api.updateMessage(id, { status });
      setReviews(prev => prev.map(review => 
        review.id === id 
          ? { ...review, status, updatedAt: new Date().toISOString() }
          : review
      ));
      
      if (selectedReview && selectedReview.id === id) {
        setSelectedReview({ ...selectedReview, status, updatedAt: new Date().toISOString() });
      }
      
      setError('');
    } catch (err: any) {
      console.error('Status update error:', err);
      setError(err.message || 'Failed to update status');
    } finally {
      setLoading(false);
    }
  }, [api, selectedReview]);

  const resetForm = () => {
    setFormData({
      clientName: '',
      rating: 5,
      message: ''
    });
  };

  const openCreateModal = () => {
    resetForm();
    setEditingId(null);
    setIsCreating(true);
    setIsEditing(false);
    setShowCreateModal(true);
  };

  const closeModal = () => {
    setShowCreateModal(false);
    setIsCreating(false);
    setIsEditing(false);
    setEditingId(null);
    resetForm();
  };

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50 p-4 relative overflow-hidden">
      {/* Sophisticated Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-gradient-to-br from-violet-400/5 via-purple-400/5 to-pink-400/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-gradient-to-br from-indigo-400/5 via-violet-400/5 to-cyan-400/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-gradient-to-br from-purple-400/5 via-pink-400/5 to-rose-400/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        
        {/* Geometric patterns */}
        <div className="absolute top-20 right-20 w-2 h-2 bg-violet-300 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
        <div className="absolute top-40 right-40 w-1 h-1 bg-purple-300 rounded-full animate-ping" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute bottom-40 left-20 w-3 h-3 bg-pink-300 rounded-full animate-ping" style={{animationDelay: '2.5s'}}></div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(100px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-100px); }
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
        .animate-fade-in { animation: fade-in 0.6s ease-out; }
        .animate-slide-in-right { animation: slide-in-right 0.6s ease-out; }
        .animate-slide-in-left { animation: slide-in-left 0.6s ease-out; }
        .animate-fade-in-up { animation: fade-in-up 0.5s ease-out; }
        .animate-scale-in { animation: scale-in 0.4s ease-out; }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Modern Header */}
      <div className="mb-6 relative z-10">
        <div className="backdrop-blur-md bg-white/70 rounded-2xl p-6 border border-white/20 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 mb-1">Reviews Management</h1>
                <p className="text-slate-600 text-sm">Customer feedback administration</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Live</span>
              </div>
              <span>•</span>
              <span>{reviews.length} reviews</span>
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
        </div>
      )}

      {/* Stats Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6 relative z-10">
        <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{animationDelay: '0.1s'}}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg">
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-slate-600 text-xs font-medium">Total</p>
              <p className="text-xl font-bold text-slate-800">{stats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{animationDelay: '0.2s'}}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-amber-100 to-amber-200 rounded-lg">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-slate-600 text-xs font-medium">Pending</p>
              <p className="text-xl font-bold text-amber-600">{stats.pending}</p>
            </div>
          </div>
        </div>
        
        <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{animationDelay: '0.3s'}}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-slate-600 text-xs font-medium">Accepted</p>
              <p className="text-xl font-bold text-emerald-600">{stats.accepted}</p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{animationDelay: '0.4s'}}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-rose-100 to-rose-200 rounded-lg">
              <X className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <p className="text-slate-600 text-xs font-medium">Rejected</p>
              <p className="text-xl font-bold text-rose-600">{stats.rejected}</p>
            </div>
          </div>
        </div>
        
        <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{animationDelay: '0.5s'}}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg">
              <Star className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-slate-600 text-xs font-medium">Avg Rating</p>
              <p className="text-xl font-bold text-yellow-600">{stats.avgRating}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 relative z-10">
        {/* Reviews List - Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Add Button */}
          <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search reviews..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all duration-300"
                />
              </div>
              <button
                onClick={openCreateModal}
                className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-3 gap-2">
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as FilterOptions['status'] }))}
                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50/80 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20 outline-none transition-all duration-300"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
              
              <select
                value={filters.rating}
                onChange={(e) => setFilters(prev => ({ ...prev, rating: e.target.value as FilterOptions['rating'] }))}
                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50/80 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20 outline-none transition-all duration-300"
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
              
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as FilterOptions['sortBy'] }))}
                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50/80 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20 outline-none transition-all duration-300"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="rating-high">Highest Rating</option>
                <option value="rating-low">Lowest Rating</option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          <div className="backdrop-blur-md bg-white/70 rounded-xl border border-white/20 shadow-lg max-h-[calc(100vh-300px)] overflow-y-auto">
            {loading && !hasLoadedRef.current ? (
              <div className="text-center py-12 px-4">
                <div className="animate-spin w-8 h-8 border-3 border-violet-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-slate-600 text-sm">Loading reviews...</p>
              </div>
            ) : processedReviews.length === 0 ? (
              <div className="text-center py-12 px-4 text-slate-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-sm mb-1">No reviews found</p>
                <p className="text-xs">Try adjusting your search or create a new review</p>
              </div>
            ) : (
              <div className="p-2">
                {processedReviews.map((review, index) => (
                  <div
                    key={review.id}
                    onClick={() => {
                      setSelectedReview(review);
                      setIsCreating(false);
                      setIsEditing(false);
                    }}
                    className={`p-4 rounded-lg cursor-pointer border transition-all duration-300 mb-2 animate-fade-in-up ${
                      selectedReview?.id === review.id
                        ? 'bg-gradient-to-r from-violet-50 to-purple-50 border-violet-300 shadow-md'
                        : 'bg-white/50 border-slate-200 hover:border-violet-300 hover:shadow-md hover:bg-white/70'
                    }`}
                    style={{animationDelay: `${index * 0.05}s`}}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-slate-800 text-sm truncate">{review.clientName}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <StarRating rating={review.rating} readonly />
                            <span className="text-xs text-slate-500">({review.rating}/5)</span>
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={review.status} />
                    </div>
                    
                    <p className="text-slate-700 text-sm mb-3 leading-relaxed line-clamp-2">{review.message}</p>
                    
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                      <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3">
          <div className="backdrop-blur-md bg-white/70 rounded-xl p-6 border border-white/20 shadow-lg min-h-[calc(100vh-200px)]">
            {selectedReview ? (
              <div className="animate-scale-in">
                <div className="flex justify-between items-start mb-6">
                  <div className="animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800">{selectedReview.clientName}</h2>
                        <div className="flex items-center gap-2">
                          <StarRating rating={selectedReview.rating} readonly size="md" />
                          <span className="text-sm text-slate-600">({selectedReview.rating}/5 stars)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                    <button
                      onClick={() => handleEdit(selectedReview)}
                      className="bg-violet-500 hover:bg-violet-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(selectedReview.id)}
                      className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Status Actions */}
                <div className="flex flex-wrap gap-2 mb-6 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                  {selectedReview.status === 'pending' ? (
                    <>
                      <button
                        onClick={() => handleStatusChange(selectedReview.id, 'accepted')}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm rounded-lg border border-emerald-200 transition-all duration-300 transform hover:scale-105 font-medium"
                      >
                        <Check className="w-4 h-4" />
                        Accept Review
                      </button>
                      
                      <button
                        onClick={() => handleStatusChange(selectedReview.id, 'rejected')}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm rounded-lg border border-rose-200 transition-all duration-300 transform hover:scale-105 font-medium"
                      >
                        <X className="w-4 h-4" />
                        Reject Review
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(selectedReview.id, 'pending')}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 text-sm rounded-lg border border-amber-200 transition-all duration-300 transform hover:scale-105 font-medium"
                    >
                      <Clock className="w-4 h-4" />
                      Reset to Pending
                    </button>
                  )}
                </div>

                {/* Review Content */}
                <div className="bg-gradient-to-br from-slate-50 to-gray-50 p-5 rounded-xl border border-slate-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300 mb-6" style={{animationDelay: '0.3s'}}>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <MessageSquare className="text-slate-600 w-4 h-4" />
                    Review Message
                  </h3>
                  <p className="text-slate-700 leading-relaxed text-sm">{selectedReview.message}</p>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium text-slate-600 mb-1">Created</p>
                    <p>{new Date(selectedReview.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium text-slate-600 mb-1">Last Updated</p>
                    <p>{new Date(selectedReview.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 animate-fade-in-up py-12">
                <div className="p-4 bg-slate-100 rounded-2xl mb-4">
                  <MessageSquare className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-slate-700">No Review Selected</h3>
                <p className="text-sm text-center max-w-md mb-6 text-slate-600">
                  Choose a review from the sidebar to view details, or create a new one to get started
                </p>
                <button
                  onClick={openCreateModal}
                  className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Create Your First Review
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <CreateReviewModal
        isOpen={showCreateModal}
        onClose={closeModal}
        formData={formData}
        onChange={(data) => setFormData(prev => ({ ...prev, ...data }))}
        onSubmit={handleSubmit}
        loading={loading}
        isEditing={isEditing}
      />
    </div>
  );
}