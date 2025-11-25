import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    
    fetch('http://localhost:3001/api/items/' + id, { signal: controller.signal })
      .then(res => res.ok ? res.json() : Promise.reject(res))
      .then(data => {
        setItem(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          navigate('/');
        }
      });

    return () => controller.abort();
  }, [id, navigate]);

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