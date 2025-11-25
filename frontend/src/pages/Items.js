import React, { useEffect, useState, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';

// Skeleton row for loading state
function SkeletonRow({ style }) {
  return (
    <div style={{ ...style, ...skeletonStyles.row }} role="presentation" aria-hidden="true">
      <div style={skeletonStyles.nameBar} />
      <div style={skeletonStyles.categoryBar} />
    </div>
  );
}

const skeletonStyles = {
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 20px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    boxSizing: 'border-box',
  },
  nameBar: {
    width: '45%',
    height: 14,
    borderRadius: 7,
    background: 'linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  },
  categoryBar: {
    width: '20%',
    height: 12,
    borderRadius: 6,
    background: 'linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  },
};

// Row component for react-window v2
function Row({ index, style, items }) {
  const item = items[index];
  return (
    <div 
      style={{ ...style, ...rowStyles.container }}
      role="listitem"
      aria-posinset={index + 1}
      aria-setsize={items.length}
    >
      <Link 
        to={'/items/' + item.id} 
        style={rowStyles.link}
        aria-label={`View ${item.name} in ${item.category}`}
      >
        <div style={rowStyles.info}>
          <span style={rowStyles.name}>{item.name}</span>
          <span style={rowStyles.price}>${item.price?.toLocaleString()}</span>
        </div>
        <span style={rowStyles.category}>{item.category}</span>
      </Link>
    </div>
  );
}

const rowStyles = {
  container: {
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    boxSizing: 'border-box',
    transition: 'background 0.15s ease',
  },
  link: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '100%',
    padding: '0 20px',
    textDecoration: 'none',
    color: 'inherit',
    boxSizing: 'border-box',
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  name: {
    fontWeight: 500,
    fontSize: 15,
    color: '#f0f0f0',
    letterSpacing: '-0.01em',
  },
  price: {
    fontSize: 13,
    color: '#6ee7b7',
    fontWeight: 500,
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
  },
  category: {
    color: '#8b8b9e',
    fontSize: 12,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '4px 10px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
  },
};

function Items() {
  const { items, pagination, fetchItems } = useData();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadItems = useCallback((signal, searchQuery, pageNum) => {
    setLoading(true);
    setError(null);
    fetchItems(signal, { page: pageNum, limit: 10, q: searchQuery })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError('Unable to load items. Please check your connection and try again.');
        }
      })
      .finally(() => setLoading(false));
  }, [fetchItems]);

  useEffect(() => {
    const controller = new AbortController();
    loadItems(controller.signal, search, page);
    return () => controller.abort();
  }, [loadItems, search, page]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleRetry = () => {
    const controller = new AbortController();
    loadItems(controller.signal, search, page);
  };

  // Render pagination numbers
  const renderPageNumbers = () => {
    if (!pagination) return null;
    const { page: current, totalPages } = pagination;
    const pages = [];
    
    pages.push(1);
    
    if (totalPages > 1 && current > 4) {
      pages.push('...');
    } else if (totalPages > 1 && current > 3) {
      pages.push(2);
    }
    
    for (let i = current - 1; i <= current + 1; i++) {
      if (i > 1 && i < totalPages && !pages.includes(i)) {
        pages.push(i);
      }
    }
    
    if (totalPages > 1 && current < totalPages - 3) {
      pages.push('...');
    } else if (totalPages > 1 && current < totalPages - 2) {
      pages.push(totalPages - 1);
    }
    
    if (totalPages > 1) {
      pages.push(totalPages);
    }
    
    return pages.map((p, idx) => 
      p === '...' ? (
        <span key={`ellipsis-${idx}`} style={styles.ellipsis} aria-hidden="true">…</span>
      ) : (
        <button
          key={p}
          onClick={() => setPage(p)}
          style={p === current ? styles.pageButtonActive : styles.pageButton}
          aria-label={`Page ${p}`}
          aria-current={p === current ? 'page' : undefined}
        >
          {p}
        </button>
      )
    );
  };

  return (
    <div style={styles.wrapper}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Outfit:wght@400;500;600&display=swap');
        
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .item-row:hover {
          background: rgba(255,255,255,0.03) !important;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }
        
        .search-input::placeholder {
          color: #6b6b7b;
        }
        
        .search-input::-webkit-search-cancel-button,
        .search-input::-webkit-search-decoration {
          -webkit-appearance: none;
          appearance: none;
        }
        
        .page-btn:hover:not(:disabled) {
          background: rgba(255,255,255,0.08) !important;
          border-color: rgba(255,255,255,0.15) !important;
        }
        
        .page-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        
        .page-btn-active:hover {
          background: #6366f1 !important;
        }
        
        .retry-btn:hover {
          background: rgba(239, 68, 68, 0.15) !important;
          border-color: rgba(239, 68, 68, 0.4) !important;
        }
      `}</style>
      
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>Items</h1>
          {pagination && (
            <span style={styles.itemCount}>
              {pagination.total.toLocaleString()} items
            </span>
          )}
        </header>

        <div style={styles.searchBox}>
          <svg 
            style={styles.searchIcon} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="search"
            placeholder="Search by name or category..."
            value={search}
            onChange={handleSearchChange}
            style={styles.input}
            className="search-input"
            aria-label="Search items"
          />
          {search && (
            <button 
              onClick={() => { setSearch(''); setPage(1); }}
              style={styles.clearButton}
              aria-label="Clear search"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        <div 
          style={styles.listContainer}
          role="list"
          aria-label="Items list"
          aria-busy={loading}
        >
          {loading ? (
            // Skeleton loading state
            <div style={styles.skeletonList}>
              {[...Array(10)].map((_, i) => (
                <SkeletonRow key={i} style={{ height: 64 }} />
              ))}
            </div>
          ) : error ? (
            // Error state
            <div style={styles.errorState} role="alert">
              <svg 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1.5"
                style={styles.errorIcon}
                aria-hidden="true"
              >
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
              <p style={styles.errorTitle}>Something went wrong</p>
              <p style={styles.errorSubtitle}>{error}</p>
              <button 
                onClick={handleRetry}
                style={styles.retryButton}
                className="retry-btn"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Try Again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div style={styles.emptyState}>
              <svg 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1.5"
                style={styles.emptyIcon}
                aria-hidden="true"
              >
                <path d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <p style={styles.emptyTitle}>No items found</p>
              <p style={styles.emptySubtitle}>Try adjusting your search terms</p>
            </div>
          ) : (
            <List
              rowComponent={Row}
              rowCount={items.length}
              rowHeight={64}
              rowProps={{ items }}
              defaultHeight={400}
              style={styles.list}
            />
          )}
        </div>

        {!loading && pagination && pagination.totalPages > 1 && (
          <nav 
            style={styles.pagination} 
            aria-label="Pagination"
            role="navigation"
          >
            <button
              onClick={() => setPage(1)}
              disabled={pagination.page === 1}
              style={styles.arrowButton}
              className="page-btn"
              aria-label="First page"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.arrowIcon}>
                <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/>
              </svg>
            </button>
            <button
              onClick={() => setPage(p => p - 1)}
              disabled={!pagination.hasPrev}
              style={styles.arrowButton}
              className="page-btn"
              aria-label="Previous page"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.arrowIcon}>
                <path d="M15 18l-6-6 6-6"/>
              </svg>
            </button>

            <div style={styles.pageNumbers} role="group" aria-label="Page numbers">
              {renderPageNumbers()}
            </div>

            <button
              onClick={() => setPage(p => p + 1)}
              disabled={!pagination.hasNext}
              style={styles.arrowButton}
              className="page-btn"
              aria-label="Next page"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.arrowIcon}>
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </button>
            <button
              onClick={() => setPage(pagination.totalPages)}
              disabled={pagination.page === pagination.totalPages}
              style={styles.arrowButton}
              className="page-btn"
              aria-label="Last page"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.arrowIcon}>
                <path d="M13 17l5-5-5-5M6 17l5-5-5-5"/>
              </svg>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
    fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#e0e0e0',
    padding: '40px 20px',
    boxSizing: 'border-box',
  },
  container: {
    maxWidth: 640,
    margin: '0 auto',
    animation: 'fadeIn 0.4s ease-out',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 600,
    margin: 0,
    background: 'linear-gradient(135deg, #f0f0f0 0%, #a0a0b0 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.02em',
  },
  itemCount: {
    fontSize: 14,
    color: '#6b6b7b',
    fontWeight: 500,
  },
  searchBox: {
    position: 'relative',
    marginBottom: 24,
  },
  searchIcon: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 20,
    height: 20,
    color: '#6b6b7b',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: '14px 48px 14px 48px',
    fontSize: 15,
    fontFamily: 'inherit',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.03)',
    color: '#f0f0f0',
    transition: 'all 0.2s ease',
  },
  clearButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'rgba(255,255,255,0.08)',
    border: 'none',
    borderRadius: 6,
    padding: 6,
    cursor: 'pointer',
    color: '#8b8b9e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
  },
  listContainer: {
    background: 'rgba(255,255,255,0.02)',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.06)',
    overflow: 'hidden',
    minHeight: 400,
  },
  skeletonList: {
    display: 'flex',
    flexDirection: 'column',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 20px',
    textAlign: 'center',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    color: '#4b4b5b',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 500,
    color: '#a0a0b0',
    margin: '0 0 8px 0',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b6b7b',
    margin: 0,
  },
  errorState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 20px',
    textAlign: 'center',
  },
  errorIcon: {
    width: 64,
    height: 64,
    color: '#ef4444',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 500,
    color: '#f87171',
    margin: '0 0 8px 0',
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#a0a0b0',
    margin: '0 0 20px 0',
    maxWidth: 300,
  },
  retryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 500,
    fontFamily: 'inherit',
    color: '#f87171',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.25)',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 28,
    padding: '16px 0',
  },
  arrowButton: {
    width: 40,
    height: 40,
    fontSize: 18,
    cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.03)',
    color: '#a0a0b0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
  },
  arrowIcon: {
    width: 18,
    height: 18,
  },
  pageNumbers: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    margin: '0 8px',
  },
  pageButton: {
    minWidth: 40,
    height: 40,
    fontSize: 14,
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.03)',
    color: '#a0a0b0',
    transition: 'all 0.15s ease',
  },
  pageButtonActive: {
    minWidth: 40,
    height: 40,
    fontSize: 14,
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'default',
    border: '1px solid #6366f1',
    borderRadius: 10,
    background: '#6366f1',
    color: '#fff',
    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
  },
  ellipsis: {
    padding: '0 8px',
    color: '#5b5b6b',
    fontSize: 14,
  },
};

export default Items;
