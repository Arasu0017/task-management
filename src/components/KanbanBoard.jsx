import React from 'react';
import { useTasks } from '../context/TaskContext';
import { Edit2, Trash2, ChevronRight, ChevronLeft, Calendar } from 'lucide-react';

export const KanbanBoard = ({ onEdit }) => {
  const { tasks, updateTask, deleteTask } = useTasks();

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      updateTask(taskId, { status: targetStatus });
    }
  };

  const shiftStatus = (task, direction) => {
    const statuses = ['Todo', 'In Progress', 'Done'];
    const currentIndex = statuses.indexOf(task.status);
    const newIndex = currentIndex + direction;
    if (newIndex >= 0 && newIndex < statuses.length) {
      updateTask(task.id, { status: statuses[newIndex] });
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const columns = [
    { title: 'To Do', status: 'Todo', color: '#818cf8' },
    { title: 'In Progress', status: 'In Progress', color: '#fbbf24' },
    { title: 'Done', status: 'Done', color: '#34d399' }
  ];

  return (
    <div className="kanban-grid">
      {columns.map(col => {
        const columnTasks = tasks.filter(t => t.status === col.status);

        return (
          <div
            key={col.status}
            className="kanban-column"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, col.status)}
          >
            <div className="column-header">
              <div className="column-title">
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: col.color }} />
                <span>{col.title}</span>
              </div>
              <span className="column-count">{columnTasks.length}</span>
            </div>

            <div className="column-body">
              {columnTasks.length === 0 ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100px',
                  color: 'var(--text-muted)',
                  fontSize: '0.875rem',
                  border: '1px dashed var(--border-color)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  Drop tasks here
                </div>
              ) : (
                columnTasks.map(task => (
                  <div
                    key={task.id}
                    className="task-card"
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                  >
                    <div className="task-card-header">
                      <span className="task-title">{task.title}</span>
                    </div>

                    {task.description && (
                      <p className="task-desc">{task.description}</p>
                    )}

                    <div className="badge-row">
                      <span className="badge category">{task.category}</span>
                      <span className={`badge prio-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>

                    <div className="task-card-footer">
                      <div className="task-date" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={12} />
                        <span>{formatDate(task.updatedAt)}</span>
                      </div>

                      <div className="card-actions">
                        {task.status !== 'Todo' && (
                          <button
                            className="action-icon"
                            onClick={() => shiftStatus(task, -1)}
                            title="Move back"
                          >
                            <ChevronLeft size={14} />
                          </button>
                        )}
                        {task.status !== 'Done' && (
                          <button
                            className="action-icon"
                            onClick={() => shiftStatus(task, 1)}
                            title="Move forward"
                          >
                            <ChevronRight size={14} />
                          </button>
                        )}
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
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
