import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { messageFrom } from '../services/api';
import { getTask, saveTask } from '../services/tasks';
import type { TaskInput } from '../services/tasks';
export function TaskFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<TaskInput>({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!id) return;
    void (async () => {
      try {
        const task = await getTask(id);
        setForm({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
        });
      } catch (err) {
        setError(messageFrom(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('A title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveTask(
        { ...form, title: form.title.trim(), description: form.description?.trim() },
        id,
      );
      navigate('/tasks');
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setSaving(false);
    }
  };
  if (loading) return <p>Loading task…</p>;
  return (
    <section className="form-page">
      <Link to="/tasks">← Back to tasks</Link>
      <form className="card form" onSubmit={submit}>
        <h1>{editing ? 'Edit task' : 'Create task'}</h1>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <label>
          Title
          <input
            value={form.title}
            maxLength={200}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            required
          />
        </label>
        <label>
          Description
          <textarea
            rows={5}
            value={form.description}
            maxLength={2000}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <div className="two-column">
          <label>
            Status
            <select
              value={form.status}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value as TaskInput['status'] })
              }
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <label>
            Priority
            <select
              value={form.priority}
              onChange={(event) =>
                setForm({ ...form, priority: event.target.value as TaskInput['priority'] })
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>
        <button disabled={saving}>{saving ? 'Saving…' : 'Save task'}</button>
      </form>
    </section>
  );
}
