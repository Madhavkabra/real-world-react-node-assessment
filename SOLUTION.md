# Solution

## Backend (Node.js)

### 1. Refactor Blocking I/O
- Replaced `fs.readFileSync` with `fs.promises.readFile` in `items.js`
- All file operations are now async/non-blocking
- Used `async/await` pattern for cleaner code

### 2. Performance (Stats Caching)
- `stats.js` already implements caching with file watcher
- Cache invalidates automatically when `items.json` changes
- Subsequent requests return cached results until file changes

### 3. Backend Unit Tests
- Added `items.test.js` with Jest + Supertest
- **GET /api/items**: Tests for fetching all items, limit param, search query, empty results
- **GET /api/items/:id**: Tests for valid ID, 404 for non-existent, invalid ID format
- **POST /api/items**: Tests for creating items, persistence verification, empty body handling
- Run with `npm test` in backend directory

---

## Frontend (React)

### 1. Memory Leak Fix
- Added `AbortController` to cancel fetch requests on unmount
- Updated `DataContext.fetchItems` to accept abort signal
- Checks `signal.aborted` before updating state

### 2. Pagination & Search
- **Server**: Added `page`, `limit`, `q` query params to `GET /api/items`
- **Server**: Returns `{ items, pagination }` with metadata (page, limit, total, totalPages, hasNext, hasPrev)
- **Client**: Search input with server-side filtering
- **Client**: Pagination UI with first/prev/next/last buttons and page numbers (1 2 ... 5 6 7 ... 10)

### 3. Virtualization
- Integrated `react-window` v2 for virtualized list
- Only visible rows render in the DOM
- Fixed 64px row height, 400px viewport

### 4. UI/UX Polish
- Dark gradient theme with glassmorphism effects
- Outfit font (UI) + JetBrains Mono (prices/IDs)
- Skeleton loading with shimmer animation
- Empty state message when no results
- Full accessibility: ARIA labels, roles, keyboard nav, `aria-busy`, `aria-current`

---

## Additional Improvements

### Error States
- User-friendly error messages on API failures
- "Try Again" button to retry without page reload
- Specific messages (e.g., "Item not found", "Unable to load items")

### Frontend Unit Tests
- `DataContext.test.js`: Context provider, fetchItems, abort handling
- `Items.test.js`: Loading, data display, search, pagination, accessibility, errors
- `ItemDetail.test.js`: Loading, data display, navigation, error states
- `App.test.js`: Routing and navigation
- Run with `npm test` in frontend directory

### ItemDetail Page Enhancements
- Matched dark theme styling
- Skeleton loading state
- Error state with retry button

---

## Trade-offs

- **react-window v2**: Uses `rowComponent` prop (not render props). Requires separate Row component.
- **Fixed row height**: Required for virtualization. Dynamic heights would need `useDynamicRowHeight`.
- **Inline styles**: Used for simplicity. Production would use CSS modules or styled-components.
- **Pagination state**: Lives in component state. Could move to URL params for shareable links.
- **Folder structure**: Current structure is flat. Production app would benefit from:
  - `components/` - Reusable UI components (Button, Input, Skeleton, Pagination)
  - `styles/` - Shared styles, theme variables, global CSS
  - `hooks/` - Custom hooks (useDebounce, usePagination)
  - `services/` or `api/` - API client functions
  - `utils/` - Helper functions
  - Backend: `controllers/` separate from `routes/`, `models/` for data access
