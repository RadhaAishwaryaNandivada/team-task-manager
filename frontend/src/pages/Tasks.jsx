import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    API.get('/tasks')
      .then(r => setTasks(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdating(taskId);
    try {
      const { data } = await API.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks(prev => prev.map(t => t._id === taskId ? data : t));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch {
      alert('Failed to delete task');
    }
  };

  const statusColor = {
    'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    'Completed': 'bg-green-100 text-green-700 border-green-200',
  };

  const priorityColor = {
    'Low': 'bg-slate-100 text-slate-500',
    'Medium': 'bg-orange-100 text-orange-600',
    'High': 'bg-red-100 text-red-600',
  };

  const filtered = filter ? tasks.filter(t => t.status === filter) : tasks;

  if (loading) return <div className="flex justify-center items-center min-h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-slate-500 mt-1">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/tasks/new" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors">
            + New Task
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['', ...STATUS_OPTIONS].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
          <div className="text-5xl mb-4">✅</div>
          <p className="text-slate-500 text-lg">No tasks found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wide">
            <div className="col-span-4">Task</div>
            <div className="col-span-2">Project</div>
            <div className="col-span-2">Assigned To</div>
            <div className="col-span-1">Priority</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1">Actions</div>
          </div>

          <div className="divide-y divide-slate-50">
            {filtered.map(task => (
              <div key={task._id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 transition-colors">
                <div className="col-span-12 md:col-span-4">
                  <p className="text-sm font-medium text-slate-800">{task.title}</p>
                  {task.description && <p className="text-xs text-slate-400 mt-0.5 truncate">{task.description}</p>}
                  {task.dueDate && (
                    <p className={`text-xs mt-0.5 ${new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="col-span-6 md:col-span-2 text-sm text-slate-500">{task.project?.title || '—'}</div>
                <div className="col-span-6 md:col-span-2 text-sm text-slate-500">{task.assignedTo?.name || 'Unassigned'}</div>
                <div className="col-span-4 md:col-span-1">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColor[task.priority]}`}>{task.priority}</span>
                </div>
                <div className="col-span-5 md:col-span-2">
                  <select
                    value={task.status}
                    onChange={e => handleStatusChange(task._id, e.target.value)}
                    disabled={updating === task._id}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium focus:outline-none cursor-pointer disabled:opacity-50 ${statusColor[task.status]}`}
                  >
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-3 md:col-span-1 flex items-center gap-2">
                  {user?.role === 'admin' && (
                    <button onClick={() => handleDelete(task._id)} className="text-red-400 hover:text-red-600 transition-colors" title="Delete">
                      🗑
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
