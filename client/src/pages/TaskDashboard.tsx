import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TaskTable } from '../components/TaskTable';
import { messageFrom } from '../services/api';
import { deleteTask, getTasks } from '../services/tasks';
import type { Task } from '../types';
export function TaskDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setTasks((await getTasks(status)).tasks);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
  }, [status]);
  const remove = async (id: string) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      await load();
    } catch (err) {
      setError(messageFrom(err));
    }
  };
  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Your tasks</h1>
          <p>Track what needs your attention.</p>
        </div>
        <Link className="button" to="/tasks/new">
          Create task
        </Link>
      </div>
      <div className="toolbar">
        <label>
          Filter by status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p>Loading tasks…</p>
      ) : (
        <TaskTable tasks={tasks} onDelete={(id) => void remove(id)} />
      )}
    </section>
  );
}
