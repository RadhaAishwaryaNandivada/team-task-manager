import { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/users').then(r => setUsers(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (id, role) => {
    try {
      const { data } = await API.put(`/users/${id}/role`, { role });
      setUsers(prev => prev.map(u => u._id === id ? data : u));
    } catch {
      alert('Failed to update role');
    }
  };

  if (loading) return <div className="flex justify-center items-center min-h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Team Members</h1>
        <p className="text-slate-500 mt-1">{users.length} registered user{users.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wide">
          <div className="col-span-5">User</div>
          <div className="col-span-3">Email</div>
          <div className="col-span-2">Joined</div>
          <div className="col-span-2">Role</div>
        </div>

        <div className="divide-y divide-slate-50">
          {users.map(u => (
            <div key={u._id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 transition-colors">
              <div className="col-span-12 md:col-span-5 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white flex-shrink-0 ${
                  u.role === 'admin' ? 'bg-blue-600' : 'bg-slate-400'
                }`}>
                  {u.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{u.name}</p>
                  {u._id === currentUser?._id && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">You</span>}
                </div>
              </div>
              <div className="col-span-6 md:col-span-3 text-sm text-slate-500">{u.email}</div>
              <div className="col-span-3 md:col-span-2 text-sm text-slate-400">
                {new Date(u.createdAt).toLocaleDateString()}
              </div>
              <div className="col-span-3 md:col-span-2">
                {u._id === currentUser?._id ? (
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full font-medium capitalize">{u.role}</span>
                ) : (
                  <select
                    value={u.role}
                    onChange={e => handleRoleChange(u._id, e.target.value)}
                    className="text-xs px-3 py-1.5 border border-slate-200 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 capitalize"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
