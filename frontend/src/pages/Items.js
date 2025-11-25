import React, { useEffect, useState, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';

// Row component for react-window v2
function Row({ index, style, items }) {
  const item = items[index];
  return (
    <div style={{ ...style, borderBottom: '1px solid #eee', boxSizing: 'border-box' }}>
      <Link to={'/items/' + item.id} style={rowStyles.link}>
        <span style={rowStyles.name}>{item.name}</span>
        <span style={rowStyles.category}>{item.category}</span>
      </Link>
    </div>
  );
}

const rowStyles = {
  link: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '100%',
    padding: '0 4px',
    textDecoration: 'none',
    color: '#333',
    boxSizing: 'border-box',
  },
  name: {
    fontWeight: 500,
  },
  category: {
    color: '#888',
    fontSize: 14,
  },
};

function Items() {
  const { items, pagination, fetchItems } = useData();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback((signal, searchQuery, pageNum) => {
    setLoading(true);
    fetchItems(signal, { page: pageNum, limit: 10, q: searchQuery })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.error(err);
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
    setPage(1); // Reset to first page on new search
  };

  return (
    <div style={styles.container}>
      <div style={styles.searchBox}>
        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={handleSearchChange}
          style={styles.input}
        />
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No items found.</p>
      ) : (
        <>
          <List
            rowComponent={Row}
            rowCount={items.length}
            rowHeight={48}
            rowProps={{ items }}
            defaultHeight={400}
            style={styles.list}
          />

          {pagination && pagination.totalPages > 1 && (
            <div style={styles.pagination}>
              {/* First page (double arrow) */}
              <button
                onClick={() => setPage(1)}
                disabled={pagination.page === 1}
                style={styles.arrowButton}
                title="First page"
              >
                «
              </button>
              {/* Previous page (single arrow) */}
              <button
                onClick={() => setPage(p => p - 1)}
                disabled={!pagination.hasPrev}
                style={styles.arrowButton}
                title="Previous page"
              >
                ‹
              </button>

              {/* Page numbers: 1 2 ... 5 6 7 ... last */}
              <div style={styles.pageNumbers}>
                {(() => {
                  const { page: current, totalPages } = pagination;
                  const pages = [];
                  
                  // Always show page 1
                  pages.push(1);
                  
                  // Show page 2 if it exists and is not adjacent to current range
                  if (totalPages > 1 && current > 4) {
                    pages.push('...');
                  } else if (totalPages > 1 && current > 3) {
                    pages.push(2);
                  }
                  
                  // Pages around current (current-1, current, current+1)
                  for (let i = current - 1; i <= current + 1; i++) {
                    if (i > 1 && i < totalPages && !pages.includes(i)) {
                      pages.push(i);
                    }
                  }
                  
                  // Show second-to-last or ellipsis before last
                  if (totalPages > 1 && current < totalPages - 3) {
                    pages.push('...');
                  } else if (totalPages > 1 && current < totalPages - 2) {
                    pages.push(totalPages - 1);
                  }
                  
                  // Always show last page
                  if (totalPages > 1) {
                    pages.push(totalPages);
                  }
                  
                  return pages.map((p, idx) => 
                    p === '...' ? (
                      <span key={`ellipsis-${idx}`} style={styles.ellipsis}>…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        style={p === current ? styles.pageButtonActive : styles.pageButton}
                      >
                        {p}
                      </button>
                    )
                  );
                })()}
              </div>

              {/* Next page (single arrow) */}
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!pagination.hasNext}
                style={styles.arrowButton}
                title="Next page"
              >
                ›
              </button>
              {/* Last page (double arrow) */}
              <button
                onClick={() => setPage(pagination.totalPages)}
                disabled={pagination.page === pagination.totalPages}
                style={styles.arrowButton}
                title="Last page"
              >
                »
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 600,
    margin: '0 auto',
    padding: 20,
  },
  searchBox: {
    marginBottom: 20,
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    fontSize: 16,
    border: '1px solid #ccc',
    borderRadius: 6,
    boxSizing: 'border-box',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 24,
  },
  arrowButton: {
    width: 36,
    height: 36,
    fontSize: 18,
    cursor: 'pointer',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    color: '#555',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumbers: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    margin: '0 8px',
  },
  pageButton: {
    minWidth: 36,
    height: 36,
    fontSize: 14,
    cursor: 'pointer',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    color: '#333',
  },
  pageButtonActive: {
    minWidth: 36,
    height: 36,
    fontSize: 14,
    cursor: 'default',
    border: '1px solid #0066cc',
    borderRadius: 4,
    background: '#0066cc',
    color: '#fff',
    fontWeight: 600,
  },
  ellipsis: {
    padding: '0 4px',
    color: '#888',
  },
};

export default Items;