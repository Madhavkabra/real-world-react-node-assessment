import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);

  const fetchItems = useCallback(async (signal, { page = 1, limit = 10, q = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (q) params.set('q', q);
    
    const res = await fetch(`http://localhost:3001/api/items?${params}`, { signal });
    const json = await res.json();
    if (!signal?.aborted) {
      setItems(json.items);
      setPagination(json.pagination);
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, pagination, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);