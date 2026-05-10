import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get(`/projects/${id}`),
      API.get(`/tasks?project=${id}`)
    ]).then(([pRes, tRes]) => {
      setProject(pRes.data);
      setTasks(tRes.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const statusColor = {
    'Pending': 'bg-amber-100 text-amber-700',
    'In Progress': 'bg-blue-100 text-blue-700',
    'Completed': 'bg-green-100 text-green-700',
  };

  if (loading) return <div className="flex justify-center items-center min-h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;
  if (!project) return <div className="text-center py-20 text-slate-400">Project not found</div>;

  const completed = tasks.filter(t => t.status === 'Completed').length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/projects" className="text-slate-400 hover:text-slate-600 text-sm">← Projects</Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700 text-sm font-medium">{project.title}</span>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
            <p className="text-slate-500 mt-1">{project.description || 'No description'}</p>
          </div>
          {user?.role === 'admin' && (
            <Link to={`/tasks/new?project=${id}`} className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
              + Add Task
            </Link>
          )}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-slate-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-slate-800">{tasks.length}</p>
            <p className="text-xs text-slate-400 mt-1">Total Tasks</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{completed}</p>
            <p className="text-xs text-slate-400 mt-1">Completed</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{project.members?.length || 0}</p>
            <p className="text-xs text-slate-400 mt-1">Members</p>
          </div>
        </div>

        {tasks.length > 0 && (
          <div className="mt-5">
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>Progress</span><span>{progress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      {/* Members */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Team Members</h2>
        {project.members?.length === 0 ? (
          <p className="text-slate-400 text-sm">No members assigned</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {project.members.map(m => (
              <div key={m._id} className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
                <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-xs text-white font-semibold">
                  {m.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{m.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{m.role}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tasks */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">Tasks ({tasks.length})</h2>
        </div>
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-slate-400">No tasks in this project</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {tasks.map(task => (
              <div key={task._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-800">{task.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Assigned to: {task.assignedTo?.name || 'Unassigned'}
                    {task.dueDate ? ` • Due: ${new Date(task.dueDate).toLocaleDateString()}` : ''}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[task.status]}`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
