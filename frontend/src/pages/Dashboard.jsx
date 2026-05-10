import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, icon, color }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm border-l-4 ${color} flex items-center gap-4`}>
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="text-3xl font-bold text-slate-800">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, tasksRes, projectsRes] = await Promise.all([
          API.get('/tasks/stats'),
          API.get('/tasks'),
          API.get('/projects'),
        ]);
        setStats(statsRes.data);
        setRecentTasks(tasksRes.data.slice(0, 5));
        setProjects(projectsRes.data.slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusColor = {
    'Pending': 'bg-amber-100 text-amber-700',
    'In Progress': 'bg-blue-100 text-blue-700',
    'Completed': 'bg-green-100 text-green-700',
  };

  const priorityColor = {
    'Low': 'bg-slate-100 text-slate-600',
    'Medium': 'bg-orange-100 text-orange-600',
    'High': 'bg-red-100 text-red-600',
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  const completionRate = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's what's happening with your projects today.</p>
        </div>
        {user?.role === 'admin' && (
          <div className="flex gap-3">
            <Link to="/projects/new" className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-700 transition-colors">
              + New Project
            </Link>
            <Link to="/tasks/new" className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
              + New Task
            </Link>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Tasks" value={stats.total} icon="📋" color="border-blue-500" />
        <StatCard label="In Progress" value={stats.inProgress} icon="⚡" color="border-amber-500" />
        <StatCard label="Completed" value={stats.completed} icon="✅" color="border-green-500" />
        <StatCard label="Overdue" value={stats.overdue} icon="🚨" color="border-red-500" />
      </div>

      {/* Progress + Projects Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Rate */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Overall Progress</h2>
          <div className="flex items-center justify-center">
            <div className="relative w-36 h-36">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#e2e8f0" strokeWidth="10" fill="none" />
                <circle
                  cx="50" cy="50" r="40"
                  stroke="#2563eb"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray={`${completionRate * 2.51} 251`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-800">{completionRate}%</span>
                <span className="text-xs text-slate-400">Done</span>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {[
              { label: 'Pending', count: stats.pending, color: 'bg-amber-400' },
              { label: 'In Progress', count: stats.inProgress, color: 'bg-blue-500' },
              { label: 'Completed', count: stats.completed, color: 'bg-green-500' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${s.color}`}></div>
                  <span className="text-slate-600">{s.label}</span>
                </div>
                <span className="font-semibold text-slate-800">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Projects */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Active Projects</h2>
            <Link to="/projects" className="text-blue-600 text-sm hover:underline">View all →</Link>
          </div>
          {projects.length === 0 ? (
            <div className="text-center py-10 text-slate-400">No projects yet</div>
          ) : (
            <div className="space-y-3">
              {projects.map(p => (
                <Link key={p._id} to={`/projects/${p._id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group">
                  <div>
                    <p className="font-medium text-slate-800 group-hover:text-blue-600 transition-colors">{p.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{p.members?.length || 0} members</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    p.status === 'active' ? 'bg-green-100 text-green-700' :
                    p.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>{p.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">Recent Tasks</h2>
          <Link to="/tasks" className="text-blue-600 text-sm hover:underline">View all →</Link>
        </div>
        {recentTasks.length === 0 ? (
          <div className="text-center py-12 text-slate-400">No tasks yet</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentTasks.map(task => (
              <div key={task._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{task.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {task.project?.title} • {task.assignedTo?.name || 'Unassigned'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priorityColor[task.priority]}`}>
                    {task.priority}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[task.status]}`}>
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
