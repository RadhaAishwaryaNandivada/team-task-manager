import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/projects')
      .then(r => setProjects(r.data))
      .catch(() => setError('Failed to load projects'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await API.delete(`/projects/${id}`);
      setProjects(prev => prev.filter(p => p._id !== id));
    } catch {
      alert('Failed to delete project');
    }
  };

  const statusColor = {
    active: 'bg-emerald-100 text-emerald-700',
    completed: 'bg-blue-100 text-blue-700',
    'on-hold': 'bg-amber-100 text-amber-700',
  };

  if (loading) return <div className="flex justify-center items-center min-h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-slate-500 mt-1">{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/projects/new" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors">
            + New Project
          </Link>
        )}
      </div>

      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

      {projects.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
          <div className="text-5xl mb-4">📁</div>
          <p className="text-slate-500 text-lg">No projects yet</p>
          {user?.role === 'admin' && (
            <Link to="/projects/new" className="inline-block mt-4 bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
              Create your first project
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map(p => (
            <div key={p._id} className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow border border-slate-100">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-xl">📁</div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[p.status]}`}>{p.status}</span>
              </div>

              <Link to={`/projects/${p._id}`}>
                <h3 className="text-base font-semibold text-slate-800 hover:text-blue-600 transition-colors mt-3">{p.title}</h3>
              </Link>
              <p className="text-sm text-slate-500 mt-1 line-clamp-2">{p.description || 'No description'}</p>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="flex -space-x-2">
                    {(p.members || []).slice(0, 3).map((m, i) => (
                      <div key={i} className="w-7 h-7 bg-slate-200 rounded-full flex items-center justify-center text-xs font-semibold border-2 border-white">
                        {m.name?.charAt(0).toUpperCase()}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-slate-400 ml-1">{p.members?.length || 0} members</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link to={`/projects/${p._id}`} className="text-xs text-blue-600 hover:underline font-medium">View</Link>
                  {user?.role === 'admin' && (
                    <button onClick={() => handleDelete(p._id)} className="text-xs text-red-500 hover:underline font-medium">Delete</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
