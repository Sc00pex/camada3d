import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, errorMessage } from '../api';

const StoreContext = createContext(null);
export function StoreProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [orderResponse, clientResponse] = await Promise.all([
        api.get('/api/orders'),
        api.get('/api/clients'),
      ]);
      setOrders(orderResponse.data);
      setClients(clientResponse.data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return (
    <StoreContext.Provider value={{ orders, clients, loading, error, reload }}>
      {children}
    </StoreContext.Provider>
  );
}
export const useStore = () => useContext(StoreContext);
