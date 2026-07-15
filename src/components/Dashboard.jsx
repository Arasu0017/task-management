import React, { useState, useEffect } from 'react';
import { useTasks } from '../context/TaskContext';
import { KanbanBoard } from './KanbanBoard';
import { TaskList } from './TaskList';
import { TaskModal } from './TaskModal';
import { 
  Plus, Search, LayoutGrid, List, CheckCircle, 
  Clock, AlertCircle, FileText 
} from 'lucide-react';

export const Dashboard = () => {
  const { tasks, fetchTasks } = useTasks();
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  // Debounced search / filter triggers
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchTasks({ search, category, priority });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, priority, fetchTasks]);

  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCreateTask = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  const totalCount = tasks.length;
  const todoCount = tasks.filter(t => t.status === 'Todo').length;
  const progressCount = tasks.filter(t => t.status === 'In Progress').length;
  const doneCount = tasks.filter(t => t.status === 'Done').length;

  return (
    <div className="dashboard-container">
      {/* Stats Cards Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-value">{totalCount}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-icon all">
            <FileText size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-value">{todoCount}</span>
            <span className="stat-label">To Do</span>
          </div>
          <div className="stat-icon todo">
            <AlertCircle size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-value">{progressCount}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-icon progress">
            <Clock size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-value">{doneCount}</span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="stat-icon completed">
            <CheckCircle size={20} />
          </div>
        </div>
      </div>

      {/* Control Bar (Filters + Actions) */}
      <div className="control-bar">
        <div className="search-filter-group">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Urgent">Urgent</option>
            <option value="Others">Others</option>
          </select>

          <select
            className="filter-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="view-actions-group">
          <div className="toggle-group">
            <button
              className={`toggle-btn ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
              title="Kanban Board View"
            >
              <LayoutGrid size={16} />
              <span>Board</span>
            </button>
            <button
              className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List Table View"
            >
              <List size={16} />
              <span>List</span>
            </button>
          </div>

          <button className="new-task-btn" onClick={handleCreateTask}>
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Visual Render Grid */}
      {viewMode === 'kanban' ? (
        <KanbanBoard onEdit={handleEditTask} />
      ) : (
        <TaskList onEdit={handleEditTask} />
      )}

      {/* Form Dialog */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        taskToEdit={taskToEdit}
      />
    </div>
  );
};
