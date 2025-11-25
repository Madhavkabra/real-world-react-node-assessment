import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { DataProvider, useData } from './DataContext';

// Test component to access context values
function TestConsumer({ onRender }) {
  const data = useData();
  onRender(data);
  return (
    <div>
      <span data-testid="items-count">{data.items.length}</span>
      <span data-testid="pagination">{JSON.stringify(data.pagination)}</span>
    </div>
  );
}

describe('DataContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('provides initial empty state', () => {
    let contextValue;
    render(
      <DataProvider>
        <TestConsumer onRender={(val) => { contextValue = val; }} />
      </DataProvider>
    );

    expect(contextValue.items).toEqual([]);
    expect(contextValue.pagination).toBeNull();
    expect(typeof contextValue.fetchItems).toBe('function');
  });

  it('fetchItems updates items and pagination from API response', async () => {
    const mockResponse = {
      items: [
        { id: 1, name: 'Test Item', category: 'Electronics', price: 100 },
        { id: 2, name: 'Another Item', category: 'Furniture', price: 200 },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    let contextValue;
    render(
      <DataProvider>
        <TestConsumer onRender={(val) => { contextValue = val; }} />
      </DataProvider>
    );

    const controller = new AbortController();
    
    await act(async () => {
      await contextValue.fetchItems(controller.signal, { page: 1, limit: 10 });
    });

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/items?page=1&limit=10',
      { signal: controller.signal }
    );
    expect(contextValue.items).toEqual(mockResponse.items);
    expect(contextValue.pagination).toEqual(mockResponse.pagination);
  });

  it('fetchItems includes search query parameter when provided', async () => {
    const mockResponse = {
      items: [{ id: 1, name: 'Laptop', category: 'Electronics', price: 999 }],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1, hasNext: false, hasPrev: false },
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    let contextValue;
    render(
      <DataProvider>
        <TestConsumer onRender={(val) => { contextValue = val; }} />
      </DataProvider>
    );

    const controller = new AbortController();
    
    await act(async () => {
      await contextValue.fetchItems(controller.signal, { page: 1, limit: 10, q: 'laptop' });
    });

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/items?page=1&limit=10&q=laptop',
      { signal: controller.signal }
    );
  });

  it('does not update state if signal is aborted', async () => {
    const mockResponse = {
      items: [{ id: 1, name: 'Test', category: 'Test', price: 100 }],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1, hasNext: false, hasPrev: false },
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    let contextValue;
    render(
      <DataProvider>
        <TestConsumer onRender={(val) => { contextValue = val; }} />
      </DataProvider>
    );

    const controller = new AbortController();
    controller.abort(); // Abort before fetch completes

    await act(async () => {
      await contextValue.fetchItems(controller.signal, { page: 1, limit: 10 });
    });

    // State should remain empty since signal was aborted
    expect(contextValue.items).toEqual([]);
    expect(contextValue.pagination).toBeNull();
  });

  it('uses default values when options not provided', async () => {
    const mockResponse = {
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0, hasNext: false, hasPrev: false },
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    let contextValue;
    render(
      <DataProvider>
        <TestConsumer onRender={(val) => { contextValue = val; }} />
      </DataProvider>
    );

    const controller = new AbortController();
    
    await act(async () => {
      await contextValue.fetchItems(controller.signal);
    });

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/items?page=1&limit=10',
      { signal: controller.signal }
    );
  });
});

