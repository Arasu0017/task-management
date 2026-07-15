import React from 'react';
import { useTasks } from '../context/TaskContext';
import { Edit2, Trash2 } from 'lucide-react';

export const TaskList = ({ onEdit }) => {
  const { tasks, updateTask, deleteTask } = useTasks();

  const handleStatusChange = (id, newStatus) => {
    updateTask(id, { status: newStatus });
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (tasks.length === 0) {
    return (
      <div className="list-view-container" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
        No tasks found matching current filters.
      </div>
    );
  }

  return (
    <div className="list-view-container">
      <div className="list-table-wrapper">
        <table className="list-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Category</th>
              <th>Last Updated</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => (
              <tr key={task.id}>
                <td>
                  <div className="title-cell">
                    <span className="title-cell-name">{task.title}</span>
                    {task.description && (
                      <span className="title-cell-desc" title={task.description}>
                        {task.description}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <select
                    className="table-status-select"
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    style={{
                      borderColor:
                        task.status === 'Done' ? 'var(--success)' :
                        task.status === 'In Progress' ? 'var(--warning)' : 'var(--accent-color)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </td>
                <td>
                  <span className={`badge prio-${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>
                </td>
                <td>
                  <span className="badge category">{task.category}</span>
                </td>
                <td>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {formatDate(task.updatedAt)}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="card-actions" style={{ justifyContent: 'flex-end' }}>
                    <button
                      className="action-icon"
                      onClick={() => onEdit(task)}
                      title="Edit Task"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      className="action-icon delete"
                      onClick={() => deleteTask(task.id)}
                      title="Delete Task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
