import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, Package, Save, X, AlertCircle, Clock, DollarSign, Car } from 'lucide-react';

interface PackageType {
  id: number;
  name: string;
  description: string;
  price: number;
  estimatedDuration: number;
  availableFor: string;
  createdAt: string;
  updatedAt: string;
}

interface FormDataType {
  name: string;
  description: string;
  price: string;
  estimatedDuration: string;
  availableFor: string;
}

function PackageDetails() {
  const [packages, setPackages] = useState<PackageType[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<PackageType | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<FormDataType>({
    name: '',
    description: '',
    price: '',
    estimatedDuration: '',
    availableFor: ''
  });

  // Fetch all packages
  const fetchPackages = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/package/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch packages');
      const result = await response.json();
      
      const data = Array.isArray(result) ? result : (result.data || []);
      setPackages(data);
      setError('');
    } catch (err: any) {
      console.error('Fetch packages error:', err);
      setError(err.message || 'Failed to fetch packages');
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch package by ID
  const fetchPackageById = async (id: string | number) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3000/api/package/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Package not found');
      const result = await response.json();
      
      const data = result.data || result;
      setSelectedPackage(data);
      setFormData({
        name: data.name || '',
        description: data.description || '',
        price: data.price?.toString() || '',
        estimatedDuration: data.estimatedDuration?.toString() || '',
        availableFor: data.availableFor || ''
      });
      setError('');
    } catch (err: any) {
      console.error('Fetch package by ID error:', err);
      setError(err.message || 'Error fetching package');
    } finally {
      setLoading(false);
    }
  };

  // Create new package
  const createPackage = async () => {
    if (!formData.name || !formData.price || !formData.estimatedDuration || !formData.availableFor) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/package/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          estimatedDuration: Number(formData.estimatedDuration),
          availableFor: formData.availableFor
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create package');
      }
      
      await fetchPackages();
      setIsCreating(false);
      resetForm();
      setError('');
    } catch (err: any) {
      console.error('Create package error:', err);
      setError(err.message || 'Error creating package');
    } finally {
      setLoading(false);
    }
  };

  // Update package
  const updatePackage = async (id: string | number) => {
    if (!formData.name || !formData.price || !formData.estimatedDuration || !formData.availableFor) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3000/api/package/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          estimatedDuration: Number(formData.estimatedDuration),
          availableFor: formData.availableFor
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update package');
      }
      
      await fetchPackages();
      await fetchPackageById(id);
      setIsEditing(false);
      setError('');
    } catch (err: any) {
      console.error('Update package error:', err);
      setError(err.message || 'Error updating package');
    } finally {
      setLoading(false);
    }
  };

  // Delete package
  const deletePackage = async (id: string | number) => {
    if (!window.confirm('Are you sure you want to delete this package?')) return;
    
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3000/api/package/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete package');
      }
      
      await fetchPackages();
      setSelectedPackage(null);
      resetForm();
      setError('');
    } catch (err: any) {
      console.error('Delete package error:', err);
      setError(err.message || 'Error deleting package');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      estimatedDuration: '',
      availableFor: ''
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredPackages = packages.filter(pkg =>
    pkg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.availableFor?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    fetchPackages();
  }, []);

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
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 mb-1">Package Management</h1>
                <p className="text-slate-600 text-sm">Streamlined package administration</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Live</span>
              </div>
              <span>•</span>
              <span>{packages.length} packages</span>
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
      `}</style>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 relative z-10">
        {/* Package List - Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Add Button */}
          <div className="backdrop-blur-md bg-white/70 rounded-xl p-4 border border-white/20 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search packages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                />
              </div>
              <button
                onClick={() => {
                  setIsCreating(true);
                  setIsEditing(false);
                  setSelectedPackage(null);
                  resetForm();
                }}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>
          </div>

          {/* Package List */}
          <div className="backdrop-blur-md bg-white/70 rounded-xl border border-white/20 shadow-lg max-h-[calc(100vh-280px)] overflow-y-auto">
            {loading ? (
              <div className="text-center py-12 px-4">
                <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-slate-600 text-sm">Loading packages...</p>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="text-center py-12 px-4 text-slate-500">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-sm mb-1">No packages found</p>
                <p className="text-xs">Try adjusting your search or create a new package</p>
              </div>
            ) : (
              <div className="p-2">
                {filteredPackages.map((pkg, index) => (
                  <div
                    key={pkg.id}
                    onClick={() => {
                      setSelectedPackage(pkg);
                      setFormData({
                        name: pkg.name || '',
                        description: pkg.description || '',
                        price: pkg.price?.toString() || '',
                        estimatedDuration: pkg.estimatedDuration?.toString() || '',
                        availableFor: pkg.availableFor || ''
                      });
                      setIsEditing(false);
                      setIsCreating(false);
                    }}
                    className={`p-4 rounded-lg cursor-pointer border transition-all duration-300 mb-2 animate-fade-in-up ${
                      selectedPackage?.id === pkg.id
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300 shadow-md'
                        : 'bg-white/50 border-slate-200 hover:border-blue-300 hover:shadow-md hover:bg-white/70'
                    }`}
                    style={{animationDelay: `${index * 0.05}s`}}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-slate-800 text-sm truncate pr-2">{pkg.name}</h3>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 whitespace-nowrap">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                      <span className="flex items-center gap-1">
                        <Car className="w-3 h-3" />
                        {pkg.availableFor}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {pkg.estimatedDuration}m
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-blue-600 font-bold text-sm">Rs. {pkg.price}</span>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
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
            {isCreating || isEditing ? (
              <div className="animate-scale-in">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                      {isCreating ? <Plus className="w-5 h-5 text-white" /> : <Edit className="w-5 h-5 text-white" />}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">
                        {isCreating ? 'Create Package' : 'Edit Package'}
                      </h2>
                      <p className="text-sm text-slate-600">
                        {isCreating ? 'Add a new service package' : 'Modify package details'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      resetForm();
                    }}
                    className="text-slate-500 hover:text-slate-700 transition-colors duration-200 p-2 hover:bg-slate-100 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Package Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                      placeholder="Enter package name"
                      required
                    />
                  </div>

                  <div className="animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Available For *
                    </label>
                    <select
                      name="availableFor"
                      value={formData.availableFor}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                      required
                    >
                      <option value="">Select vehicle type</option>
                      <option value="Car">Car</option>
                      <option value="Motorcycle">Motorcycle</option>
                      <option value="Truck">Truck</option>
                      <option value="Bus">Bus</option>
                      <option value="Van">Van</option>
                      <option value="Car, Van">Car, Van</option>
                      <option value="All Vehicles">All Vehicles</option>
                    </select>
                  </div>

                  <div className="animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Price (Rs.) *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>
                  </div>

                  <div className="animate-fade-in-up" style={{animationDelay: '0.4s'}}>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Duration (minutes) *
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="number"
                        name="estimatedDuration"
                        value={formData.estimatedDuration}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-300"
                        placeholder="Minutes"
                        min="1"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-6 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none transition-all duration-300"
                    placeholder="Optional package description..."
                  />
                </div>

                <div className="flex gap-3 animate-fade-in-up" style={{animationDelay: '0.6s'}}>
                  <button
                    onClick={() => {
                      if (isCreating) {
                        createPackage();
                      } else {
                        if (selectedPackage) {
                          updatePackage(selectedPackage.id);
                        }
                      }
                    }}
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 font-semibold transition-all duration-300 transform hover:scale-105 shadow-md text-sm"
                  >
                    <Save className="w-4 h-4" />
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></div>
                        Saving...
                      </span>
                    ) : (
                      isCreating ? 'Create Package' : 'Update Package'
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      resetForm();
                    }}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : selectedPackage ? (
              <div className="animate-scale-in">
                <div className="flex justify-between items-start mb-6">
                  <div className="animate-fade-in-up">
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">{selectedPackage.name}</h2>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Car className="w-4 h-4" />
                      <span>{selectedPackage.availableFor}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => deletePackage(selectedPackage.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.1s'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="text-blue-600 w-4 h-4" />
                      <h3 className="text-blue-700 font-semibold text-sm">Price</h3>
                    </div>
                    <p className="text-xl font-bold text-slate-800">Rs. {selectedPackage.price}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.2s'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="text-purple-600 w-4 h-4" />
                      <h3 className="text-purple-700 font-semibold text-sm">Duration</h3>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{selectedPackage.estimatedDuration} min</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300" style={{animationDelay: '0.3s'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <Car className="text-green-600 w-4 h-4" />
                      <h3 className="text-green-700 font-semibold text-sm">Vehicle</h3>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{selectedPackage.availableFor}</p>
                  </div>
                </div>

                {selectedPackage.description && (
                  <div className="bg-gradient-to-br from-slate-50 to-gray-50 p-5 rounded-xl border border-slate-200/50 animate-fade-in-up hover:shadow-md transition-all duration-300 mb-6" style={{animationDelay: '0.4s'}}>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                      <Package className="text-slate-600 w-4 h-4" />
                      Description
                    </h3>
                    <p className="text-slate-700 leading-relaxed text-sm">{selectedPackage.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium text-slate-600 mb-1">Created</p>
                    <p>{new Date(selectedPackage.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium text-slate-600 mb-1">Last Updated</p>
                    <p>{new Date(selectedPackage.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 animate-fade-in-up py-12">
                <div className="p-4 bg-slate-100 rounded-2xl mb-4">
                  <Package className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-slate-700">No Package Selected</h3>
                <p className="text-sm text-center max-w-md mb-6 text-slate-600">
                  Choose a package from the sidebar to view details, or create a new one to get started
                </p>
                <button
                  onClick={() => {
                    setIsCreating(true);
                    setIsEditing(false);
                    setSelectedPackage(null);
                    resetForm();
                  }}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Create Your First Package
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PackageDetails;