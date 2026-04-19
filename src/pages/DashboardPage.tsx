import { useAuthStore } from '@/store/authStore';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h1>WireGuard Manager</h1>
        <div>
          <span>Welcome, {user?.username}</span>
          <button onClick={logout} style={{ marginLeft: '20px' }}>Logout</button>
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h2>Dashboard</h2>
        <p>User: {user?.username}</p>
        <p>Email: {user?.email}</p>
        <p>Admin: {user?.is_admin ? 'Yes' : 'No'}</p>
      </div>

      {user?.is_admin && (
        <div style={{ marginTop: '30px' }}>
          <h2>Admin Panel</h2>
          <p>Manage users and projects here</p>
        </div>
      )}
    </div>
  );
}
