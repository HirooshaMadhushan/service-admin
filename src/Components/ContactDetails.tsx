import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Mail, Phone, User, MessageSquare, Clock, CheckCircle, Reply, Eye, Search, 
  AlertCircle, X, Calendar, Send, MoreVertical, Download, Plus
} from 'lucide-react';

// ============= TYPES =============
interface Contact {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
  updatedAt: string;
}

interface FilterOptions {
  status: 'all' | 'unread' | 'read' | 'replied';
  sortBy: 'newest' | 'oldest' | 'name';
}

interface EmailReply {
  to: string;
  subject: string;
  message: string;
}

// Component Props Types
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

interface StatusBadgeProps {
  status: Contact['status'];
}

interface StatsCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  color?: string;
  index: number;
}

interface ContactRowProps {
  contact: Contact;
  onClick: (contact: Contact) => void;
  onStatusChange: (id: number, status: Contact['status']) => void;
  index: number;
}

interface ContactDetailsModalProps {
  contact: Contact | null;
  onClose: () => void;
  onReply: () => void;
  onStatusUpdate: (id: number, status: Contact['status']) => void;
  loading: boolean;
}

interface ReplyModalProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
  onSend: (reply: EmailReply) => void;
  loading: boolean;
}

// ============= HOOKS =============
const useContactAPI = () => {
  const baseURL = 'http://localhost:3000/api/contact';
  
  return {
    getAllContacts: async () => {
      const response = await fetch(`${baseURL}/`, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    
    updateContactStatus: async (id: number, status: Contact['status']) => {
      const response = await fetch(`${baseURL}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }
  };
};

// ============= COMPACT COMPONENTS =============
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, title = "", size = "md" }) => {
  if (!isOpen) return null;
  
  const sizeClasses: Record<string, string> = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl"
  };

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`backdrop-blur-md bg-white/90 rounded-2xl shadow-xl border border-white/20 ${sizeClasses[size]} w-full max-h-[68vh] overflow-hidden animate-scale-in`}>
        {title && (
          <div className="flex items-center justify-between p-6 border-b border-white/20">
            <h2 className="text-xl font-bold text-slate-800">{title}</h2>
            <button 
              onClick={onClose} 
              className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="overflow-auto max-h-[calc(68vh-4rem)]">
          {children}
        </div>
      </div>
    </div>
  );
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config: Record<Contact['status'], { bg: string; text: string; dot: string }> = {
    unread: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
    read: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
    replied: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' }
  };
  
  const { bg, text, dot } = config[status];
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <div className={`w-2 h-2 rounded-full ${dot} animate-pulse`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const StatsCard: React.FC<StatsCardProps> = ({ icon: Icon, label, value, color = "blue", index }) => (
  <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 animate-fade-in-up" 
       style={{animationDelay: `${index * 0.1}s`}}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-600 mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
      <div className={`p-3 bg-gradient-to-br from-${color}-500 to-${color === 'blue' ? 'purple' : color}-600 rounded-xl shadow-lg`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const ContactRow: React.FC<ContactRowProps> = ({ contact, onClick, onStatusChange, index }) => (
  <div
    onClick={() => onClick(contact)}
    className="p-4 rounded-lg cursor-pointer border transition-all duration-300 mb-2 animate-fade-in-up hover:shadow-md bg-white/50 border-slate-200 hover:border-blue-300 hover:bg-white/70"
    style={{animationDelay: `${index * 0.05}s`}}
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800 text-sm mb-1">{contact.name}</h3>
          <p className="text-xs text-slate-600 flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {contact.email}
          </p>
        </div>
      </div>
      <StatusBadge status={contact.status} />
    </div>

    <div className="mb-3">
      <p className="text-sm text-slate-700 font-medium mb-1">
        {contact.subject || 'No subject'}
      </p>
      <p className="text-xs text-slate-600 line-clamp-2">
        {contact.message}
      </p>
    </div>

    <div className="flex items-center justify-between text-xs text-slate-500">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(contact.createdAt).toLocaleDateString()}
        </span>
        {contact.phone && (
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            Phone
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (contact.status === 'unread') {
              onStatusChange(contact.id, 'read');
            }
          }}
          className="p-1 text-slate-400 hover:text-blue-600 transition-colors duration-200 hover:bg-blue-50 rounded-lg"
          title={contact.status === 'unread' ? 'Mark as read' : 'Already read'}
          disabled={contact.status !== 'unread'}
        >
          <Eye className={`w-4 h-4 ${contact.status === 'unread' ? '' : 'text-blue-600'}`} />
        </button>
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
      </div>
    </div>
  </div>
);

const ContactDetailsModal: React.FC<ContactDetailsModalProps> = ({ contact, onClose, onReply, onStatusUpdate, loading }) => (
  <Modal isOpen={!!contact} onClose={onClose} title={`Contact Details - ${contact?.name}`} size="lg">
    {contact && (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/20">
          <StatusBadge status={contact.status} />
          <div className="flex gap-3">
            <button
              onClick={onReply}
              disabled={loading}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
            >
              <Reply className="w-4 h-4" />
              Reply
            </button>
            {contact.status === 'unread' && (
              <button
                onClick={() => onStatusUpdate(contact.id, 'read')}
                disabled={loading}
                className="bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 font-medium text-sm"
              >
                <Eye className="w-4 h-4" />
                Mark Read
              </button>
            )}
            {contact.status === 'read' && (
              <button
                onClick={() => onStatusUpdate(contact.id, 'replied')}
                disabled={loading}
                className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
              >
                <CheckCircle className="w-4 h-4" />
                Mark Replied
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="backdrop-blur-md bg-gradient-to-br from-blue-50 to-cyan-50 p-5 rounded-xl border border-blue-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300">
            <h3 className="text-sm font-semibold text-blue-700 mb-3 flex items-center gap-2">
              <User className="text-blue-600 w-4 h-4" />
              Contact Information
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-800">{contact.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-slate-500" />
                <a href={`mailto:${contact.email}`} className="text-blue-600 hover:underline">
                  {contact.email}
                </a>
              </div>
              {contact.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <a href={`tel:${contact.phone}`} className="text-blue-600 hover:underline">
                    {contact.phone}
                  </a>
                </div>
              )}
            </div>
          </div>
          
          <div className="backdrop-blur-md bg-gradient-to-br from-purple-50 to-pink-50 p-5 rounded-xl border border-purple-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.1s'}}>
            <h3 className="text-sm font-semibold text-purple-700 mb-3 flex items-center gap-2">
              <Clock className="text-purple-600 w-4 h-4" />
              Timeline
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-slate-800">Received: {new Date(contact.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-slate-500" />
                <span className="text-slate-800">Updated: {new Date(contact.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {contact.subject && (
          <div className="backdrop-blur-md bg-gradient-to-br from-slate-50 to-gray-50 p-5 rounded-xl border border-slate-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.2s'}}>
            <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <MessageSquare className="text-slate-600 w-4 h-4" />
              Subject
            </h3>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <p className="font-medium text-blue-900">{contact.subject}</p>
            </div>
          </div>
        )}

        <div className="backdrop-blur-md bg-gradient-to-br from-slate-50 to-gray-50 p-5 rounded-xl border border-slate-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.3s'}}>
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <MessageSquare className="text-slate-600 w-4 h-4" />
            Message
          </h3>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 min-h-[120px]">
            <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{contact.message}</p>
          </div>
        </div>
      </div>
    )}
  </Modal>
);

const ReplyModal: React.FC<ReplyModalProps> = ({ contact, isOpen, onClose, onSend, loading }) => {
  const [formData, setFormData] = useState<EmailReply>({
    to: '',
    subject: '',
    message: ''
  });

  useEffect(() => {
    if (contact) {
      setFormData({
        to: contact.email,
        subject: contact.subject ? `Re: ${contact.subject}` : 'Re: Your inquiry',
        message: `Dear ${contact.name},\n\nThank you for contacting us.\n\n\n\nBest regards,\nCustomer Service Team`
      });
    }
  }, [contact]);

  const handleSubmit = () => {
    if (formData.to && formData.subject && formData.message) {
      onSend(formData);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Reply to ${contact?.name}`} size="md">
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <div className="animate-fade-in-up">
            <label className="block text-sm font-semibold text-slate-700 mb-2">To</label>
            <input
              type="email"
              value={formData.to}
              onChange={(e) => setFormData(prev => ({ ...prev, to: e.target.value }))}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
            />
          </div>
          
          <div className="animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
            />
          </div>
          
          <div className="animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Message</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              rows={10}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none transition-all duration-300"
            />
          </div>
        </div>
        
        <div className="flex gap-3 pt-4 border-t border-white/20 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 font-semibold transition-all duration-300 transform hover:scale-105 shadow-md text-sm flex-1 justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Reply
              </>
            )}
          </button>
          
          <button
            onClick={onClose}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ============= MAIN COMPONENT =============
export default function ContactManagement() {
  const api = useContactAPI();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterOptions>({ status: 'all', sortBy: 'newest' });
  
  const hasLoadedRef = useRef(false);

  // Stats
  const stats = useMemo(() => ({
    total: contacts.length,
    unread: contacts.filter(c => c.status === 'unread').length,
    read: contacts.filter(c => c.status === 'read').length,
    replied: contacts.filter(c => c.status === 'replied').length,
  }), [contacts]);

  // Filtered contacts
  const filteredContacts = useMemo(() => {
    let filtered = contacts.filter(contact => {
      const searchMatch = searchTerm === '' || 
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.subject && contact.subject.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const statusMatch = filters.status === 'all' || contact.status === filters.status;
      return searchMatch && statusMatch;
    });

    return filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'name': return a.name.localeCompare(b.name);
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [contacts, searchTerm, filters]);

  const fetchContacts = useCallback(async () => {
    if (hasLoadedRef.current) return;
    
    setLoading(true);
    try {
      const result = await api.getAllContacts();
      setContacts(result.data || []);
      hasLoadedRef.current = true;
    } catch (err) {
      setError('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  }, [api]);

  const handleStatusUpdate = useCallback(async (id: number, status: Contact['status']) => {
    try {
      await api.updateContactStatus(id, status);
      
      // Update contacts list
      setContacts(prev => prev.map(c => 
        c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c
      ));
      
      // Update selected contact if it's the same one
      if (selectedContact?.id === id) {
        setSelectedContact(prev => prev ? { ...prev, status, updatedAt: new Date().toISOString() } : null);
      }
      
      setError('');
    } catch (err) {
      setError(`Failed to update status to ${status}`);
      console.error('Status update error:', err);
    }
  }, [api, selectedContact]);

  const handleContactClick = useCallback(async (contact: Contact) => {
    setSelectedContact(contact);
    
    // Automatically mark as read when opening the message
    if (contact.status === 'unread') {
      try {
        await handleStatusUpdate(contact.id, 'read');
        // Update the selected contact state immediately
        setSelectedContact(prev => prev ? { ...prev, status: 'read' } : null);
      } catch (err) {
        console.error('Failed to update status to read:', err);
      }
    }
  }, [handleStatusUpdate]);

  const handleReply = useCallback(async (replyData: EmailReply) => {
    setLoading(true);
    try {
      // Open email client with pre-filled data
      const mailtoLink = `mailto:${replyData.to}?subject=${encodeURIComponent(replyData.subject)}&body=${encodeURIComponent(replyData.message)}`;
      window.open(mailtoLink);
      
      // Automatically update status to 'replied' after opening email client
      if (selectedContact) {
        await handleStatusUpdate(selectedContact.id, 'replied');
        // Update the selected contact state immediately
        setSelectedContact(prev => prev ? { ...prev, status: 'replied' } : null);
      }
      
      setShowReplyModal(false);
      setError('');
    } catch (err) {
      setError('Failed to process reply');
      console.error('Reply error:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedContact, handleStatusUpdate]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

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
        <div className="backdrop-blur-md bg-white/70 rounded-2xl p-6 border border-white/20 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 mb-1">Contact Management</h1>
                <p className="text-slate-600 text-sm">Manage customer inquiries efficiently</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Live</span>
                </div>
                <span>•</span>
                <span>{contacts.length} contacts</span>
              </div>
              <button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-4 backdrop-blur-md bg-red-50/80 border border-red-200 rounded-xl p-4 flex items-center gap-3 animate-slide-in-right shadow-lg">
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

      <style>{`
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

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 relative z-10">
        {/* Contact List - Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-3">
            <StatsCard icon={MessageSquare} label="Total" value={stats.total} index={0} />
            <StatsCard icon={Mail} label="Unread" value={stats.unread} color="red" index={1} />
            <StatsCard icon={Eye} label="Read" value={stats.read} color="blue" index={2} />
            <StatsCard icon={CheckCircle} label="Replied" value={stats.replied} color="green" index={3} />
          </div>

          {/* Search and Filters */}
          <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg">
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search contacts, emails, subjects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                />
              </div>
              
              <div className="flex gap-2">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as FilterOptions['status'] }))}
                  className="flex-1 bg-slate-50/80 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                >
                  <option value="all">All Status</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
                
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as FilterOptions['sortBy'] }))}
                  className="flex-1 bg-slate-50/80 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact List */}
          <div className="backdrop-blur-md bg-white/70 rounded-xl border border-white/20 shadow-lg max-h-[calc(100vh-400px)] overflow-y-auto">
            {loading ? (
              <div className="text-center py-12 px-4">
                <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-slate-600 text-sm">Loading contacts...</p>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="text-center py-12 px-4 text-slate-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-sm mb-1">No contacts found</p>
                <p className="text-xs">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="p-2">
                {filteredContacts.map((contact, index) => (
                  <ContactRow
                    key={contact.id}
                    contact={contact}
                    onClick={handleContactClick}
                    onStatusChange={handleStatusUpdate}
                    index={index}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3">
          <div className="backdrop-blur-md bg-white/70 rounded-xl p-6 border border-white/20 shadow-lg min-h-[calc(100vh-200px)]">
            {selectedContact ? (
              <div className="animate-scale-in">
                <div className="flex justify-between items-start mb-6">
                  <div className="animate-fade-in-up">
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">{selectedContact.name}</h2>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Mail className="w-4 h-4" />
                      <span>{selectedContact.email}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                    <button
                      onClick={() => setShowReplyModal(true)}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                    >
                      <Reply className="w-4 h-4" />
                      Reply
                    </button>
                    {selectedContact.status === 'unread' && (
                      <button
                        onClick={() => handleStatusUpdate(selectedContact.id, 'read')}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 font-medium text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.1s'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="text-blue-600 w-4 h-4" />
                      <h3 className="text-blue-700 font-semibold text-sm">Status</h3>
                    </div>
                    <StatusBadge status={selectedContact.status} />
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.2s'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="text-purple-600 w-4 h-4" />
                      <h3 className="text-purple-700 font-semibold text-sm">Received</h3>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{new Date(selectedContact.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.3s'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="text-green-600 w-4 h-4" />
                      <h3 className="text-green-700 font-semibold text-sm">Contact</h3>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{selectedContact.phone ? 'Available' : 'Email only'}</p>
                  </div>
                </div>

                {selectedContact.subject && (
                  <div className="bg-gradient-to-br from-slate-50 to-gray-50 p-5 rounded-xl border border-slate-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300 mb-6" style={{animationDelay: '0.4s'}}>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                      <MessageSquare className="text-slate-600 w-4 h-4" />
                      Subject
                    </h3>
                    <p className="text-slate-800 font-medium">{selectedContact.subject}</p>
                  </div>
                )}

                <div className="bg-gradient-to-br from-slate-50 to-gray-50 p-5 rounded-xl border border-slate-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.5s'}}>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <MessageSquare className="text-slate-600 w-4 h-4" />
                    Message
                  </h3>
                  <div className="bg-white p-4 rounded-lg border border-slate-200 min-h-[200px]">
                    <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{selectedContact.message}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 mt-6 animate-fade-in-up" style={{animationDelay: '0.6s'}}>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium text-slate-600 mb-1">Created</p>
                    <p>{new Date(selectedContact.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium text-slate-600 mb-1">Last Updated</p>
                    <p>{new Date(selectedContact.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 animate-fade-in-up py-12">
                <div className="p-4 bg-slate-100 rounded-2xl mb-4">
                  <MessageSquare className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-slate-700">No Contact Selected</h3>
                <p className="text-sm text-center max-w-md mb-6 text-slate-600">
                  Choose a contact from the sidebar to view details and manage inquiries
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ContactDetailsModal
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
        onReply={() => setShowReplyModal(true)}
        onStatusUpdate={handleStatusUpdate}
        loading={loading}
      />

      <ReplyModal
        contact={selectedContact}
        isOpen={showReplyModal}
        onClose={() => setShowReplyModal(false)}
        onSend={handleReply}
        loading={loading}
      />
    </div>
  );
}