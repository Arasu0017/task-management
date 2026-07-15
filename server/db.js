import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'data', 'db.json');

// Ensure data folder exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initial state
const defaultDb = {
  users: [],
  tasks: []
};

function readDb() {
  try {
    if (!fs.existsSync(dbPath)) {
      writeDb(defaultDb);
      return defaultDb;
    }
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading DB:', error);
    return defaultDb;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing DB:', error);
  }
}

export const db = {
  getUsers() {
    return readDb().users;
  },
  getUserByUsername(username) {
    return this.getUsers().find(u => u.username.toLowerCase() === username.toLowerCase());
  },
  getUserById(id) {
    return this.getUsers().find(u => u.id === id);
  },
  addUser(username, hashedPassword) {
    const data = readDb();
    const newUser = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      username,
      hashedPassword
    };
    data.users.push(newUser);
    writeDb(data);
    return newUser;
  },
  getTasks() {
    return readDb().tasks;
  },
  getTasksByUserId(userId) {
    return this.getTasks().filter(t => t.userId === userId);
  },
  getTaskById(id) {
    return this.getTasks().find(t => t.id === id);
  },
  addTask(taskData) {
    const data = readDb();
    const newTask = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      ...taskData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    data.tasks.push(newTask);
    writeDb(data);
    return newTask;
  },
  updateTask(id, taskData) {
    const data = readDb();
    const index = data.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    data.tasks[index] = {
      ...data.tasks[index],
      ...taskData,
      updatedAt: new Date().toISOString()
    };
    writeDb(data);
    return data.tasks[index];
  },
  deleteTask(id) {
    const data = readDb();
    const index = data.tasks.findIndex(t => t.id === id);
    if (index === -1) return false;
    
    data.tasks.splice(index, 1);
    writeDb(data);
    return true;
  }
};
