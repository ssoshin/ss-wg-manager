import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';

function App() {
  const { token, user, isLoading, verifyToken } = useAuthStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (token) {
        await verifyToken();
      }
      setInitialized(true);
    };
    init();
  }, []);

  if (!initialized || isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return user ? <DashboardPage /> : <LoginPage />;
}

export default App;
