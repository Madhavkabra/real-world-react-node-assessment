import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import Items from './Items';
import { DataProvider } from '../state/DataContext';

// Mock react-window List component
jest.mock('react-window', () => ({
  List: ({ rowComponent: RowComponent, rowCount, rowProps }) => (
    <div data-testid="virtual-list">
      {Array.from({ length: rowCount }, (_, index) => (
        <RowComponent key={index} index={index} style={{}} {...rowProps} />
      ))}
    </div>
  ),
}));

// Helper to render with providers
const renderWithProviders = async (ui) => {
  const result = render(
    <BrowserRouter>
      <DataProvider>
        {ui}
      </DataProvider>
    </BrowserRouter>
  );
  // Wait for initial effects to settle
  await Promise.resolve();
  return result;
};

// Mock data
const mockItems = [
  { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
  { id: 2, name: 'Wireless Headphones', category: 'Electronics', price: 399 },
  { id: 3, name: 'Standing Desk', category: 'Furniture', price: 799 },
];

const mockPagination = {
  page: 1,
  limit: 10,
  total: 25,
  totalPages: 3,
  hasNext: true,
  hasPrev: false,
};

const mockPaginationPage2 = {
  page: 2,
  limit: 10,
  total: 25,
  totalPages: 3,
  hasNext: true,
  hasPrev: true,
};

describe('Items Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Loading State', () => {
    it('shows skeleton loading state initially', async () => {
      global.fetch.mockImplementation(() => new Promise(() => {})); // Never resolves

      await renderWithProviders(<Items />);

      // Should show skeleton rows
      const skeletons = document.querySelectorAll('[role="presentation"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('shows loading indicator with aria-busy', async () => {
      global.fetch.mockImplementation(() => new Promise(() => {}));

      await renderWithProviders(<Items />);

      const list = screen.getByRole('list', { name: /items list/i });
      expect(list).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('Data Display', () => {
    it('displays items after loading', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByText('Laptop Pro')).toBeInTheDocument();
      });

      expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
      expect(screen.getByText('Standing Desk')).toBeInTheDocument();
    });

    it('displays item prices correctly', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByText('$2,499')).toBeInTheDocument();
      });

      expect(screen.getByText('$399')).toBeInTheDocument();
      expect(screen.getByText('$799')).toBeInTheDocument();
    });

    it('displays item categories', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        const electronics = screen.getAllByText('Electronics');
        expect(electronics.length).toBe(2);
      });

      expect(screen.getByText('Furniture')).toBeInTheDocument();
    });

    it('displays total item count in header', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByText('25 items')).toBeInTheDocument();
      });
    });

    it('renders items as links to detail page', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByText('Laptop Pro')).toBeInTheDocument();
      });

      const link = screen.getByRole('link', { name: /view laptop pro/i });
      expect(link).toHaveAttribute('href', '/items/1');
    });
  });

  describe('Empty State', () => {
    it('shows empty state when no items found', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ 
          items: [], 
          pagination: { page: 1, limit: 10, total: 0, totalPages: 0, hasNext: false, hasPrev: false } 
        }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByText('No items found')).toBeInTheDocument();
      });

      expect(screen.getByText('Try adjusting your search terms')).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('renders search input with correct placeholder', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      const searchInput = screen.getByRole('searchbox', { name: /search items/i });
      expect(searchInput).toBeInTheDocument();
      expect(searchInput).toHaveAttribute('placeholder', 'Search by name or category...');
    });

    it('updates search value on input', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      const searchInput = screen.getByRole('searchbox', { name: /search items/i });
      
      await userEvent.type(searchInput, 'laptop');
      
      expect(searchInput).toHaveValue('laptop');
    });

    it('shows clear button when search has value', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      const searchInput = screen.getByRole('searchbox', { name: /search items/i });
      
      // Clear button should not exist initially
      expect(screen.queryByRole('button', { name: /clear search/i })).not.toBeInTheDocument();

      await userEvent.type(searchInput, 'test');

      // Clear button should appear
      expect(screen.getByRole('button', { name: /clear search/i })).toBeInTheDocument();
    });

    it('clears search when clear button is clicked', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      const searchInput = screen.getByRole('searchbox', { name: /search items/i });
      
      await userEvent.type(searchInput, 'test');
      expect(searchInput).toHaveValue('test');

      const clearButton = screen.getByRole('button', { name: /clear search/i });
      await userEvent.click(clearButton);

      expect(searchInput).toHaveValue('');
    });

    it('triggers new fetch with search query', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      const searchInput = screen.getByRole('searchbox', { name: /search items/i });
      
      await userEvent.type(searchInput, 'laptop');

      await waitFor(() => {
        const calls = global.fetch.mock.calls;
        const lastCall = calls[calls.length - 1][0];
        expect(lastCall).toContain('q=laptop');
      });
    });
  });

  describe('Pagination', () => {
    it('shows pagination when totalPages > 1', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
      });
    });

    it('hides pagination when only one page', async () => {
      const singlePagePagination = { ...mockPagination, totalPages: 1, hasNext: false };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: singlePagePagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByText('Laptop Pro')).toBeInTheDocument();
      });

      expect(screen.queryByRole('navigation', { name: /pagination/i })).not.toBeInTheDocument();
    });

    it('disables first and previous buttons on first page', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
      });

      expect(screen.getByRole('button', { name: /first page/i })).toBeDisabled();
      expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled();
    });

    it('enables next and last buttons when hasNext is true', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
      });

      expect(screen.getByRole('button', { name: /next page/i })).not.toBeDisabled();
      expect(screen.getByRole('button', { name: /last page/i })).not.toBeDisabled();
    });

    it('highlights current page button', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
      });

      const pageOneButton = screen.getByRole('button', { name: /page 1/i });
      expect(pageOneButton).toHaveAttribute('aria-current', 'page');
    });

    it('fetches next page when next button is clicked', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ items: mockItems, pagination: mockPaginationPage2 }),
        });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
      });

      const nextButton = screen.getByRole('button', { name: /next page/i });
      await userEvent.click(nextButton);

      await waitFor(() => {
        const calls = global.fetch.mock.calls;
        const lastCall = calls[calls.length - 1][0];
        expect(lastCall).toContain('page=2');
      });
    });

    it('fetches first page when first button is clicked', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ items: mockItems, pagination: mockPaginationPage2 }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
        });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
      });

      const firstButton = screen.getByRole('button', { name: /first page/i });
      await userEvent.click(firstButton);

      await waitFor(() => {
        const calls = global.fetch.mock.calls;
        const lastCall = calls[calls.length - 1][0];
        expect(lastCall).toContain('page=1');
      });
    });
  });

  describe('Accessibility', () => {
    it('has accessible search input', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      const searchInput = screen.getByRole('searchbox', { name: /search items/i });
      expect(searchInput).toBeInTheDocument();
    });

    it('has accessible pagination navigation', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        const nav = screen.getByRole('navigation', { name: /pagination/i });
        expect(nav).toBeInTheDocument();
      });
    });

    it('has accessible item links with descriptive labels', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      await waitFor(() => {
        const link = screen.getByRole('link', { name: /view laptop pro in electronics/i });
        expect(link).toBeInTheDocument();
      });
    });

    it('has accessible list with proper role', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ items: mockItems, pagination: mockPagination }),
      });

      await renderWithProviders(<Items />);

      const list = screen.getByRole('list', { name: /items list/i });
      expect(list).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('logs error to console when fetch fails', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const error = new Error('Network error');
      
      global.fetch.mockRejectedValueOnce(error);

      await renderWithProviders(<Items />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith(error);
      });

      consoleSpy.mockRestore();
    });

    it('does not log AbortError', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const abortError = new Error('Aborted');
      abortError.name = 'AbortError';
      
      global.fetch.mockRejectedValueOnce(abortError);

      await renderWithProviders(<Items />);

      await waitFor(() => {
        // Give time for the error to potentially be logged
        return new Promise(resolve => setTimeout(resolve, 100));
      });

      expect(consoleSpy).not.toHaveBeenCalledWith(abortError);

      consoleSpy.mockRestore();
    });
  });
});

