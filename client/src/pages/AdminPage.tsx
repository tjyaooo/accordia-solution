import { useEffect, useState } from 'react';
import { TaskTable } from '../components/TaskTable';
import { messageFrom } from '../services/api';
import { getTasks } from '../services/tasks';
import type { Task } from '../types';
export function AdminPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void (async () => {
      try {
        setTasks((await getTasks(undefined, true)).tasks);
      } catch (err) {
        setError(messageFrom(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  return (
    <section>
      <h1>All tasks</h1>
      <p>Administrator view across all accounts.</p>
      {error && <p className="error">{error}</p>}
      {loading ? <p>Loading tasks…</p> : <TaskTable tasks={tasks} showOwner />}
    </section>
  );
}
