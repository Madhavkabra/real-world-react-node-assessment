import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchItem = useCallback((signal) => {
    setLoading(true);
    setError(null);
    
    fetch('http://localhost:3001/api/items/' + id, { signal })
      .then(res => {
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('Item not found. It may have been removed.');
          }
          throw new Error('Failed to load item details.');
        }
        return res.json();
      })
      .then(data => {
        setItem(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load item. Please check your connection and try again.');
          setLoading(false);
        }
      });
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    fetchItem(controller.signal);
    return () => controller.abort();
  }, [fetchItem]);

  const handleRetry = () => {
    const controller = new AbortController();
    fetchItem(controller.signal);
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.skeleton}>
            <div style={styles.skeletonTitle} />
            <div style={styles.skeletonLine} />
            <div style={styles.skeletonLine} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <style>{`
          .retry-btn:hover {
            background: rgba(239, 68, 68, 0.15) !important;
            border-color: rgba(239, 68, 68, 0.4) !important;
          }
        `}</style>
        <Link to="/" style={styles.backLink}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.backIcon}>
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Items
        </Link>
        
        <div style={styles.errorCard} role="alert">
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
          <p style={styles.errorTitle}>Unable to load item</p>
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
      </div>
    );
  }

  if (!item) return null;

  return (
    <div style={styles.container}>
      <Link to="/" style={styles.backLink}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.backIcon}>
          <path d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
        Back to Items
      </Link>
      
      <div style={styles.card}>
        <span style={styles.category}>{item.category}</span>
        <h1 style={styles.name}>{item.name}</h1>
        <div style={styles.priceContainer}>
          <span style={styles.priceLabel}>Price</span>
          <span style={styles.price}>${item.price?.toLocaleString()}</span>
        </div>
        <div style={styles.idBadge}>ID: {item.id}</div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 560,
    margin: '0 auto',
    padding: '40px 20px',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    color: '#8b8b9e',
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 24,
    padding: '8px 12px',
    borderRadius: 8,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    transition: 'all 0.15s ease',
  },
  backIcon: {
    width: 18,
    height: 18,
  },
  card: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: 32,
  },
  category: {
    display: 'inline-block',
    color: '#8b8b9e',
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    padding: '6px 14px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    marginBottom: 16,
  },
  name: {
    fontSize: 32,
    fontWeight: 600,
    color: '#f0f0f0',
    margin: '0 0 24px 0',
    letterSpacing: '-0.02em',
    lineHeight: 1.2,
  },
  priceContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    padding: '20px 24px',
    background: 'rgba(110, 231, 183, 0.08)',
    borderRadius: 12,
    border: '1px solid rgba(110, 231, 183, 0.15)',
    marginBottom: 20,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: 500,
    color: '#6ee7b7',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  price: {
    fontSize: 28,
    fontWeight: 600,
    color: '#6ee7b7',
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
  },
  idBadge: {
    fontSize: 13,
    color: '#5b5b6b',
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
  },
  errorCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 20,
    padding: '60px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  errorIcon: {
    width: 56,
    height: 56,
    color: '#ef4444',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 500,
    color: '#f87171',
    margin: '0 0 8px 0',
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#a0a0b0',
    margin: '0 0 24px 0',
    maxWidth: 280,
    lineHeight: 1.5,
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
  skeleton: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  skeletonTitle: {
    width: '60%',
    height: 32,
    borderRadius: 8,
    background: 'linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  },
  skeletonLine: {
    width: '40%',
    height: 20,
    borderRadius: 6,
    background: 'linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  },
};

export default ItemDetail;