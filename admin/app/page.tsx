'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

type User = {
  id: string;
  email: string;
  created_at: string;
  user_metadata: {
    full_name?: string;
    role?: string;
    student_id?: string;
  };
};

type Service = {
  id: string;
  title: string;
  category: string;
  price: string;
  is_active: boolean;
  rating: number;
  review_count: number;
  created_at: string;
};

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'services'>('users');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    // Fetch users from auth.users (requires service_role key in production)
    // For now, fetch from profiles table
    const { data: profilesData } = await supabase.from('profiles').select('*');
    
    // Fetch services
    const { data: servicesData } = await supabase.from('services').select('*');

    setUsers((profilesData as any) || []);
    setServices((servicesData as any) || []);
    setLoading(false);
  };

  const toggleServiceStatus = async (id: string, currentStatus: boolean) => {
    await supabase.from('services').update({ is_active: !currentStatus }).eq('id', id);
    fetchData();
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    await supabase.from('profiles').delete().eq('id', id);
    fetchData();
  };

  const deleteService = async (id: string) => {
    if (!confirm('Delete this service? This cannot be undone.')) return;
    await supabase.from('services').delete().eq('id', id);
    fetchData();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#0B2540] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Linc Admin</h1>
            <p className="text-sm text-gray-300">Manage users and service providers</p>
          </div>
          <div className="text-sm text-gray-300">
            {users.length} users • {services.length} services
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-6 mt-6">
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'users'
                ? 'border-b-2 border-[#0B2540] text-[#0B2540]'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'services'
                ? 'border-b-2 border-[#0B2540] text-[#0B2540]'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Services ({services.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : activeTab === 'users' ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Joined</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium">{user.full_name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.email || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                        user.role === 'provider' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role || 'customer'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.student_id || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-12 text-gray-500">No users yet</div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {services.map((service) => (
                  <tr key={service.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium">{service.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{service.category}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{service.price}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      ⭐ {service.rating?.toFixed(1) || '0.0'} ({service.review_count || 0})
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleServiceStatus(service.id, service.is_active)}
                        className={`px-3 py-1 text-xs font-semibold rounded ${
                          service.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {service.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => deleteService(service.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {services.length === 0 && (
              <div className="text-center py-12 text-gray-500">No services yet</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
