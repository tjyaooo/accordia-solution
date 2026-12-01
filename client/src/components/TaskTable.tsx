import { Link } from 'react-router-dom';
import type { Task } from '../types';
export function TaskTable({
  tasks,
  showOwner = false,
  onDelete,
}: {
  tasks: Task[];
  showOwner?: boolean;
  onDelete?: (id: string) => void;
}) {
  if (!tasks.length) return <p className="empty">No tasks found.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Priority</th>
            {showOwner && <th>Owner</th>}
            <th>Updated</th>
            {onDelete && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td>
                <strong>{task.title}</strong>
                {task.description && <small>{task.description}</small>}
              </td>
              <td>
                <span className={`badge ${task.status}`}>{task.status.replace('_', ' ')}</span>
              </td>
              <td>
                <span className={`badge ${task.priority}`}>{task.priority}</span>
              </td>
              {showOwner && <td>{task.ownerName ?? 'Unknown user'}</td>}
              <td>{new Date(task.updatedAt).toLocaleDateString()}</td>
              {onDelete && (
                <td className="actions">
                  <Link to={`/tasks/${task.id}/edit`}>Edit</Link>
                  <button className="danger" onClick={() => onDelete(task.id)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
