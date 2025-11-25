const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../index');

const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Store original data to restore after tests
let originalData;

beforeAll(async () => {
  originalData = await fs.readFile(DATA_PATH, 'utf8');
});

afterAll(async () => {
  // Restore original data
  await fs.writeFile(DATA_PATH, originalData);
});

describe('GET /api/items', () => {
  it('should return all items', async () => {
    const res = await request(app).get('/api/items');
    
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('should limit results when limit query param is provided', async () => {
    const res = await request(app).get('/api/items?limit=2');
    
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it('should filter items by search query', async () => {
    const res = await request(app).get('/api/items?q=laptop');
    
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].name.toLowerCase()).toContain('laptop');
  });

  it('should return empty array when search query matches nothing', async () => {
    const res = await request(app).get('/api/items?q=nonexistentitem12345');
    
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should combine limit and search query', async () => {
    const res = await request(app).get('/api/items?q=e&limit=1');
    
    expect(res.status).toBe(200);
    expect(res.body.length).toBeLessThanOrEqual(1);
  });
});

describe('GET /api/items/:id', () => {
  it('should return a single item by id', async () => {
    const res = await request(app).get('/api/items/1');
    
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
    expect(res.body).toHaveProperty('name');
  });

  it('should return 404 for non-existent item', async () => {
    const res = await request(app).get('/api/items/99999');
    
    expect(res.status).toBe(404);
  });

  it('should return 404 for invalid id format', async () => {
    const res = await request(app).get('/api/items/invalid');
    
    expect(res.status).toBe(404);
  });
});

describe('POST /api/items', () => {
  it('should create a new item', async () => {
    const newItem = {
      name: 'Test Item',
      category: 'Test Category',
      price: 100
    };

    const res = await request(app)
      .post('/api/items')
      .send(newItem)
      .set('Content-Type', 'application/json');
    
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Test Item');
    expect(res.body.category).toBe('Test Category');
    expect(res.body.price).toBe(100);
  });

  it('should persist the created item', async () => {
    const newItem = {
      name: 'Persisted Item',
      category: 'Test',
      price: 50
    };

    const createRes = await request(app)
      .post('/api/items')
      .send(newItem)
      .set('Content-Type', 'application/json');
    
    const createdId = createRes.body.id;

    // Fetch the item to verify persistence
    const getRes = await request(app).get(`/api/items/${createdId}`);
    
    expect(getRes.status).toBe(200);
    expect(getRes.body.name).toBe('Persisted Item');
  });

  it('should handle empty body', async () => {
    const res = await request(app)
      .post('/api/items')
      .send({})
      .set('Content-Type', 'application/json');
    
    // Current implementation doesn't validate, so it creates item with just id
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
  });
});

