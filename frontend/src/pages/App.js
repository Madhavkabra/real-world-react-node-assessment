import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';

const styles = {
  app: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
    fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  nav: {
    padding: '16px 24px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    background: 'rgba(0,0,0,0.2)',
    backdropFilter: 'blur(10px)',
  },
  link: {
    color: '#e0e0e0',
    textDecoration: 'none',
    fontSize: 15,
    fontWeight: 500,
    padding: '8px 16px',
    borderRadius: 8,
    background: 'rgba(255,255,255,0.05)',
    transition: 'all 0.15s ease',
  },
};

function App() {
  return (
    <DataProvider>
      <div style={styles.app}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap');
          body { margin: 0; background: #0f0f1a; }
          .nav-link:hover { background: rgba(255,255,255,0.1) !important; }
        `}</style>
        <nav style={styles.nav}>
          <Link to="/" style={styles.link} className="nav-link">Items</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetail />} />
        </Routes>
      </div>
    </DataProvider>
  );
}

export default App;