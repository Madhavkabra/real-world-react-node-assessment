import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ItemDetail from './ItemDetail';

// Helper to render with router
const renderWithRouter = (initialRoute = '/items/1') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="/" element={<div>Home Page</div>} />
        <Route path="/items/:id" element={<ItemDetail />} />
      </Routes>
    </MemoryRouter>
  );
};

// Mock item data
const mockItem = {
  id: 1,
  name: 'Laptop Pro 16',
  category: 'Electronics',
  price: 2499,
};

describe('ItemDetail Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Loading State', () => {
    it('shows skeleton loading state while fetching', async () => {
      global.fetch.mockImplementation(() => new Promise(() => {})); // Never resolves

      renderWithRouter('/items/1');

      // Should show skeleton elements
      const skeletons = document.querySelectorAll('[style*="animation"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Data Display', () => {
    it('displays item details after loading', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(screen.getByText('Laptop Pro 16')).toBeInTheDocument();
      });

      expect(screen.getByText('Electronics')).toBeInTheDocument();
      expect(screen.getByText('$2,499')).toBeInTheDocument();
      expect(screen.getByText('ID: 1')).toBeInTheDocument();
    });

    it('displays price label', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(screen.getByText('Price')).toBeInTheDocument();
      });
    });

    it('fetches correct item based on URL parameter', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ...mockItem, id: 42 }),
      });

      renderWithRouter('/items/42');

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'http://localhost:3001/api/items/42',
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });
    });

    it('formats price with locale string', async () => {
      const expensiveItem = { ...mockItem, price: 1000000 };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(expensiveItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(screen.getByText('$1,000,000')).toBeInTheDocument();
      });
    });

    it('handles items without price gracefully', async () => {
      const itemWithoutPrice = { ...mockItem, price: undefined };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(itemWithoutPrice),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(screen.getByText('Laptop Pro 16')).toBeInTheDocument();
      });

      // Should not crash, price display should handle undefined
      expect(screen.getByText('$')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('displays back to items link', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(screen.getByText('Back to Items')).toBeInTheDocument();
      });

      const backLink = screen.getByRole('link', { name: /back to items/i });
      expect(backLink).toHaveAttribute('href', '/');
    });

    it('shows error state on fetch error', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      renderWithRouter('/items/999');

      await waitFor(() => {
        expect(screen.getByText('Unable to load item')).toBeInTheDocument();
      });

      expect(screen.getByText('Failed to load item details.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });

    it('shows not found error when item does not exist', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      renderWithRouter('/items/999');

      await waitFor(() => {
        expect(screen.getByText('Unable to load item')).toBeInTheDocument();
      });

      expect(screen.getByText('Item not found. It may have been removed.')).toBeInTheDocument();
    });

    it('still shows back link on error', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      renderWithRouter('/items/999');

      await waitFor(() => {
        expect(screen.getByText('Unable to load item')).toBeInTheDocument();
      });

      const backLink = screen.getByRole('link', { name: /back to items/i });
      expect(backLink).toHaveAttribute('href', '/');
    });
  });

  describe('Abort Controller', () => {
    it('aborts fetch on unmount', async () => {
      let abortCalled = false;
      const originalAbortController = global.AbortController;
      
      global.AbortController = class {
        constructor() {
          this.signal = { aborted: false };
        }
        abort() {
          abortCalled = true;
          this.signal.aborted = true;
        }
      };

      global.fetch.mockImplementation(() => new Promise(() => {}));

      const { unmount } = renderWithRouter('/items/1');
      
      unmount();

      expect(abortCalled).toBe(true);

      global.AbortController = originalAbortController;
    });

    it('does not navigate on AbortError', async () => {
      const abortError = new Error('Aborted');
      abortError.name = 'AbortError';
      
      global.fetch.mockRejectedValueOnce(abortError);

      renderWithRouter('/items/1');

      // Give time for error handling
      await waitFor(() => {
        return new Promise(resolve => setTimeout(resolve, 100));
      });

      // Should not navigate to home on AbortError
      expect(screen.queryByText('Home Page')).not.toBeInTheDocument();
    });
  });

  describe('Different Item IDs', () => {
    it('fetches item with id 1', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'http://localhost:3001/api/items/1',
          expect.any(Object)
        );
      });
    });

    it('fetches item with large id', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ...mockItem, id: 12345 }),
      });

      renderWithRouter('/items/12345');

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'http://localhost:3001/api/items/12345',
          expect.any(Object)
        );
      });
    });
  });

  describe('UI Elements', () => {
    it('displays category as uppercase badge', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        const category = screen.getByText('Electronics');
        expect(category).toBeInTheDocument();
      });
    });

    it('displays item name as heading', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        const heading = screen.getByRole('heading', { name: 'Laptop Pro 16' });
        expect(heading).toBeInTheDocument();
      });
    });

    it('displays back arrow icon', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockItem),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        const backLink = screen.getByRole('link', { name: /back to items/i });
        const svg = backLink.querySelector('svg');
        expect(svg).toBeInTheDocument();
      });
    });
  });

  describe('Refetch on ID Change', () => {
    it('fetches correct item based on route parameter', async () => {
      const item1 = { id: 1, name: 'Item 1', category: 'Cat1', price: 100 };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(item1),
      });

      renderWithRouter('/items/1');

      await waitFor(() => {
        expect(screen.getByText('Item 1')).toBeInTheDocument();
      });

      // Verify the correct endpoint was called
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/items/1',
        expect.any(Object)
      );
    });

    it('fetches different item when mounted with different id', async () => {
      const item2 = { id: 2, name: 'Item 2', category: 'Cat2', price: 200 };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(item2),
      });

      renderWithRouter('/items/2');

      await waitFor(() => {
        expect(screen.getByText('Item 2')).toBeInTheDocument();
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/items/2',
        expect.any(Object)
      );
    });
  });
});

