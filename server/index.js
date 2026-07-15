import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { hashPassword, verifyPassword, generateToken, authenticateToken, JWT_SECRET } from './auth.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Auth Endpoints
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  if (username.trim().length < 3 || password.length < 6) {
    return res.status(400).json({ error: 'Username must be at least 3 characters and password at least 6 characters' });
  }

  const existing = db.getUserByUsername(username);
  if (existing) {
    return res.status(400).json({ error: 'Username already taken' });
  }

  const hashedPassword = hashPassword(password);
  const user = db.addUser(username, hashedPassword);
  const token = generateToken(user);

  res.status(201).json({ token, user: { id: user.id, username: user.username } });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const user = db.getUserByUsername(username);
  if (!user || !verifyPassword(password, user.hashedPassword)) {
    return res.status(400).json({ error: 'Invalid username or password' });
  }

  const token = generateToken(user);
  res.json({ token, user: { id: user.id, username: user.username } });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = db.getUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user: { id: user.id, username: user.username } });
});

// Tasks CRUD API
app.get('/api/tasks', authenticateToken, (req, res) => {
  const userId = req.user.id;
  let tasks = db.getTasksByUserId(userId);

  // Filtering
  const { status, category, priority, search } = req.query;
  if (status) {
    tasks = tasks.filter(t => t.status === status);
  }
  if (category) {
    tasks = tasks.filter(t => t.category.toLowerCase() === category.toLowerCase());
  }
  if (priority) {
    tasks = tasks.filter(t => t.priority === priority);
  }
  if (search) {
    const q = search.toLowerCase();
    tasks = tasks.filter(t => 
      t.title.toLowerCase().includes(q) || 
      t.description.toLowerCase().includes(q)
    );
  }

  // Sort: updatedAt descending (most recent first)
  tasks.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  res.json(tasks);
});

app.post('/api/tasks', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { title, description, status, priority, category } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const newTask = db.addTask({
    title: title.trim(),
    description: description ? description.trim() : '',
    status: status || 'Todo',
    priority: priority || 'Medium',
    category: category || 'Work',
    userId
  });

  // Broadcast WebSocket update
  broadcastToUser(userId, { type: 'TASK_CREATED', payload: newTask, clientId: req.headers['x-client-id'] });

  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { title, description, status, priority, category } = req.body;

  const existingTask = db.getTaskById(id);
  if (!existingTask) {
    return res.status(404).json({ error: 'Task not found' });
  }

  if (existingTask.userId !== userId) {
    return res.status(403).json({ error: 'Unauthorized to modify this task' });
  }

  const updatedTask = db.updateTask(id, {
    title: title !== undefined ? title.trim() : existingTask.title,
    description: description !== undefined ? description.trim() : existingTask.description,
    status: status !== undefined ? status : existingTask.status,
    priority: priority !== undefined ? priority : existingTask.priority,
    category: category !== undefined ? category : existingTask.category
  });

  // Broadcast WebSocket update
  broadcastToUser(userId, { type: 'TASK_UPDATED', payload: updatedTask, clientId: req.headers['x-client-id'] });

  res.json(updatedTask);
});

app.delete('/api/tasks/:id', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const existingTask = db.getTaskById(id);
  if (!existingTask) {
    return res.status(404).json({ error: 'Task not found' });
  }

  if (existingTask.userId !== userId) {
    return res.status(403).json({ error: 'Unauthorized to delete this task' });
  }

  const deleted = db.deleteTask(id);
  if (deleted) {
    // Broadcast WebSocket update
    broadcastToUser(userId, { type: 'TASK_DELETED', payload: { id }, clientId: req.headers['x-client-id'] });
    return res.json({ success: true });
  }

  res.status(500).json({ error: 'Could not delete task' });
});

// Setup HTTP Server & WebSocket
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

// Keep track of WS clients grouped by User ID
const userClients = new Map();

server.on('upgrade', (request, socket, head) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const token = url.searchParams.get('token');

  if (!token) {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
    socket.destroy();
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, decoded);
    });
  });
});

wss.on('connection', (ws, request, decoded) => {
  const userId = decoded.id;
  
  if (!userClients.has(userId)) {
    userClients.set(userId, new Set());
  }
  userClients.get(userId).add(ws);

  // Send initial ping to keep connection alive
  const pingInterval = setInterval(() => {
    if (ws.readyState === 1) {
      ws.ping();
    }
  }, 30000);

  ws.on('close', () => {
    clearInterval(pingInterval);
    const clients = userClients.get(userId);
    if (clients) {
      clients.delete(ws);
      if (clients.size === 0) {
        userClients.delete(userId);
      }
    }
  });

  ws.on('error', () => {
    ws.close();
  });
});

// Broadcasts JSON message to all WebSocket connections of a specific user
export function broadcastToUser(userId, data) {
  const clients = userClients.get(userId);
  if (!clients) return;
  const message = JSON.stringify(data);
  clients.forEach(client => {
    if (client.readyState === 1 /* OPEN */) {
      client.send(message);
    }
  });
}

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
