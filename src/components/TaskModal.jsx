import React, { useState, useEffect } from 'react';
import { useTasks } from '../context/TaskContext';
import { X, Save } from 'lucide-react';

export const TaskModal = ({ isOpen, onClose, taskToEdit = null }) => {
  const { createTask, updateTask } = useTasks();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Todo');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Work');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
      setCategory(taskToEdit.category);
    } else {
      setTitle('');
      setDescription('');
      setStatus('Todo');
      setPriority('Medium');
      setCategory('Work');
    }
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    const taskData = { title, description, status, priority, category };
    
    let success;
    if (taskToEdit) {
      success = await updateTask(taskToEdit.id, taskData);
    } else {
      success = await createTask(taskData);
    }

    setLoading(false);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{taskToEdit ? 'Edit Task' : 'Create New Task'}</h3>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label htmlFor="task-title">Title *</label>
              <div className="input-wrapper">
                <input
                  id="task-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title"
                  required
                  maxLength={100}
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="task-desc">Description</label>
              <div className="input-wrapper">
                <textarea
                  id="task-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide details about the task..."
                  rows={3}
                  maxLength={500}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label htmlFor="task-prio">Priority</label>
                <div className="input-wrapper">
                  <select
                    id="task-prio"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="task-cat">Category</label>
                <div className="input-wrapper">
                  <select
                    id="task-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Urgent">Urgent</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="task-status">Status</label>
              <div className="input-wrapper">
                <select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button className="cancel-btn" type="button" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button className="submit-btn" type="submit" disabled={loading} style={{ padding: '0.5rem 1.25rem' }}>
              <Save size={16} style={{ marginRight: '0.5rem' }} />
              {taskToEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
