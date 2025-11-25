import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// Mock child components to isolate App component testing
jest.mock('./Items', () => {
  return function MockItems() {
    return <div data-testid="items-page">Items Page</div>;
  };
});

jest.mock('./ItemDetail', () => {
  return function MockItemDetail() {
    return <div data-testid="item-detail-page">Item Detail Page</div>;
  };
});

// Helper to render App with router
const renderApp = (initialRoute = '/') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>
  );
};

describe('App Component', () => {
  describe('Navigation', () => {
    it('renders navigation bar', () => {
      renderApp();
      
      const nav = document.querySelector('nav');
      expect(nav).toBeInTheDocument();
    });

    it('renders Items link in navigation', () => {
      renderApp();
      
      const itemsLink = screen.getByRole('link', { name: /items/i });
      expect(itemsLink).toBeInTheDocument();
      expect(itemsLink).toHaveAttribute('href', '/');
    });

    it('navigates to Items page when clicking Items link', async () => {
      renderApp('/items/1');
      
      // Should be on item detail page initially
      expect(screen.getByTestId('item-detail-page')).toBeInTheDocument();

      const itemsLink = screen.getByRole('link', { name: /items/i });
      await userEvent.click(itemsLink);

      expect(screen.getByTestId('items-page')).toBeInTheDocument();
    });
  });

  describe('Routing', () => {
    it('renders Items page at root path', () => {
      renderApp('/');
      
      expect(screen.getByTestId('items-page')).toBeInTheDocument();
    });

    it('renders ItemDetail page at /items/:id path', () => {
      renderApp('/items/1');
      
      expect(screen.getByTestId('item-detail-page')).toBeInTheDocument();
    });

    it('renders ItemDetail page with different id', () => {
      renderApp('/items/42');
      
      expect(screen.getByTestId('item-detail-page')).toBeInTheDocument();
    });
  });

  describe('DataProvider', () => {
    it('wraps routes with DataProvider', () => {
      // This test verifies the structure - DataProvider is present
      // by checking that the app renders without context errors
      renderApp();
      
      expect(screen.getByTestId('items-page')).toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('applies dark theme background', () => {
      renderApp();
      
      const appContainer = document.querySelector('[style*="background"]');
      expect(appContainer).toBeInTheDocument();
    });

    it('loads Outfit font', () => {
      renderApp();
      
      const styleTag = document.querySelector('style');
      expect(styleTag.textContent).toContain('Outfit');
    });

    it('sets body background color', () => {
      renderApp();
      
      const styleTag = document.querySelector('style');
      expect(styleTag.textContent).toContain('body');
      expect(styleTag.textContent).toContain('#0f0f1a');
    });
  });

  describe('Layout', () => {
    it('renders nav above content', () => {
      renderApp();
      
      const nav = document.querySelector('nav');
      const content = screen.getByTestId('items-page');
      
      // Nav should come before content in DOM
      expect(nav.compareDocumentPosition(content)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
  });
});

