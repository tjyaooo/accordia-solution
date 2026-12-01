import request from 'supertest';
import bcrypt from 'bcrypt';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../app';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { Task } from '../models/Task';
import { User } from '../models/User';

let mongo: MongoMemoryServer;
const credentials = { name: 'Test User', email: 'user@example.com', password: 'password123' };
async function registeredAgent(input = credentials) {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send(input).expect(200);
  return agent;
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
});
afterEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
});
afterAll(async () => {
  await disconnectDatabase();
  await mongo.stop();
});

describe('authentication', () => {
  it('registers, creates a session, and exposes only public user fields', async () => {
    const response = await request(app).post('/api/auth/register').send(credentials).expect(200);
    expect(response.headers['set-cookie']).toBeDefined();
    expect(response.body.data.user).toMatchObject({
      name: credentials.name,
      email: credentials.email,
      role: 'user',
    });
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });
  it('rejects invalid credentials', async () => {
    await registeredAgent();
    await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: 'wrong-password' })
      .expect(401);
  });
  it('protects private endpoints', async () => {
    await request(app).get('/api/tasks').expect(401);
  });
});

describe('tasks and authorization', () => {
  it('creates, updates, and deletes an owned task', async () => {
    const agent = await registeredAgent();
    const created = await agent
      .post('/api/tasks')
      .send({ title: 'Write tests', description: 'API tests', status: 'pending', priority: 'high' })
      .expect(201);
    const id = created.body.data.task.id;
    await agent
      .put(`/api/tasks/${id}`)
      .send({ title: 'Write tests', description: 'Done', status: 'completed', priority: 'medium' })
      .expect(200)
      .expect((res) => expect(res.body.data.task.status).toBe('completed'));
    await agent.delete(`/api/tasks/${id}`).expect(204);
    await agent.get(`/api/tasks/${id}`).expect(404);
  });
  it('prevents a user from reading, updating, or deleting another users task', async () => {
    const owner = await registeredAgent();
    const task = await owner
      .post('/api/tasks')
      .send({ title: 'Private task', status: 'pending', priority: 'low' })
      .expect(201);
    const other = await registeredAgent({
      name: 'Other',
      email: 'other@example.com',
      password: 'password123',
    });
    const id = task.body.data.task.id;
    await other.get(`/api/tasks/${id}`).expect(403);
    await other
      .put(`/api/tasks/${id}`)
      .send({ title: 'Changed', status: 'pending', priority: 'low' })
      .expect(403);
    await other.delete(`/api/tasks/${id}`).expect(403);
  });
  it('filters a users task list by status', async () => {
    const agent = await registeredAgent();
    await agent
      .post('/api/tasks')
      .send({ title: 'Pending', status: 'pending', priority: 'low' })
      .expect(201);
    await agent
      .post('/api/tasks')
      .send({ title: 'Finished', status: 'completed', priority: 'low' })
      .expect(201);
    const response = await agent.get('/api/tasks?status=completed').expect(200);
    expect(response.body.data.tasks).toHaveLength(1);
    expect(response.body.data.tasks[0].title).toBe('Finished');
  });
});

describe('admin access', () => {
  it('allows admins but denies standard users from listing all tasks', async () => {
    const standard = await registeredAgent();
    await standard.get('/api/admin/tasks').expect(403);
    const passwordHash = await bcrypt.hash('password123', 12);
    await User.create({ name: 'Admin', email: 'admin@example.com', passwordHash, role: 'admin' });
    const admin = request.agent(app);
    await admin
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'password123' })
      .expect(200);
    await admin.get('/api/admin/tasks').expect(200);
  });
});
