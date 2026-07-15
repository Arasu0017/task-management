import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { useAuth } from './AuthContext';

const TaskContext = createContext(null);

// Unique client identifier to distinguish between browser tabs
export const localClientId = Math.random().toString(36).substring(2, 9);

export const TaskProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast notifications management
  const addToast = useCallback((title, msg, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, title, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch Tasks with filters
  const fetchTasks = useCallback(async (filters = {}) => {
    if (!token) return;
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val) queryParams.append(key, val);
      });

      const response = await fetch(`/api/tasks?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Client-ID': localClientId
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Create Task
  const createTask = useCallback(async (taskData) => {
    if (!token) return false;
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Client-ID': localClientId
        },
        body: JSON.stringify(taskData)
      });

      if (response.ok) {
        const newTask = await response.json();
        // Optimistic update
        setTasks(prev => [newTask, ...prev]);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error creating task:', err);
      return false;
    }
  }, [token]);

  // Update Task
  const updateTask = useCallback(async (id, taskData) => {
    if (!token) return false;
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Client-ID': localClientId
        },
        body: JSON.stringify(taskData)
      });

      if (response.ok) {
        const updated = await response.json();
        // Optimistic update
        setTasks(prev => prev.map(t => t.id === id ? updated : t));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error updating task:', err);
      return false;
    }
  }, [token]);

  // Delete Task
  const deleteTask = useCallback(async (id) => {
    if (!token) return false;
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Client-ID': localClientId
        }
      });

      if (response.ok) {
        // Optimistic update
        setTasks(prev => prev.filter(t => t.id !== id));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error deleting task:', err);
      return false;
    }
  }, [token]);

  // WebSocket Connection
  useEffect(() => {
    if (!token || !user) {
      setWsConnected(false);
      return;
    }

    let socket;
    let reconnectTimeout;
    let isMounted = true;

    const connectWS = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws?token=${token}`;

      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        if (isMounted) {
          setWsConnected(true);
          console.log('Real-time updates websocket connected');
        }
      };

      socket.onmessage = (event) => {
        if (!isMounted) return;
        try {
          const data = JSON.parse(event.data);
          const { type, payload, clientId } = data;

          // Only process updates from OTHER clients to avoid double updating
          if (clientId === localClientId) return;

          if (type === 'TASK_CREATED') {
            setTasks(prev => [payload, ...prev]);
            addToast('Task Created', `"${payload.title}" was created on another device`, 'success');
          } else if (type === 'TASK_UPDATED') {
            setTasks(prev => prev.map(t => t.id === payload.id ? payload : t));
            addToast('Task Updated', `"${payload.title}" was updated on another device`, 'info');
          } else if (type === 'TASK_DELETED') {
            setTasks(prev => {
              const deletedTask = prev.find(t => t.id === payload.id);
              const title = deletedTask ? deletedTask.title : 'A task';
              addToast('Task Deleted', `"${title}" was deleted on another device`, 'warning');
              return prev.filter(t => t.id !== payload.id);
            });
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      socket.onclose = () => {
        if (isMounted) {
          setWsConnected(false);
          console.log('WebSocket closed. Reconnecting...');
          reconnectTimeout = setTimeout(connectWS, 3000);
        }
      };

      socket.onerror = (err) => {
        console.error('WebSocket encountered error:', err);
        socket.close();
      };
    };

    connectWS();

    return () => {
      isMounted = false;
      clearTimeout(reconnectTimeout);
      if (socket) {
        socket.close();
      }
    };
  }, [token, user, addToast]);

  // Initial load
  useEffect(() => {
    if (token) {
      fetchTasks();
    } else {
      setTasks([]);
    }
  }, [token, fetchTasks]);

  return (
    <TaskContext.Provider value={{
      tasks,
      loading,
      wsConnected,
      toasts,
      addToast,
      removeToast,
      fetchTasks,
      createTask,
      updateTask,
      deleteTask
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);
