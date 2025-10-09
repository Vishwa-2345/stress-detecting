import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { Student, Staff, Admin } from './data/mockData';

function App() {
  const [currentUser, setCurrentUser] = useState<Student | Staff | Admin | null>(null);
  const [currentRole, setCurrentRole] = useState<string | null>(null);

  const handleLogin = (user: any, role: string) => {
    setCurrentUser(user);
    setCurrentRole(role);
  };

  const handleLogout = () => {
    // Clear authentication data from localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    
    setCurrentUser(null);
    setCurrentRole(null);
  };

  if (!currentUser || !currentRole) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (currentRole === 'student') {
    return <StudentDashboard user={currentUser as Student} onLogout={handleLogout} />;
  }

  if (currentRole === 'staff') {
    return <StaffDashboard user={currentUser as Staff} onLogout={handleLogout} />;
  }

  if (currentRole === 'admin') {
    return (
      <AdminDashboard
        user={currentUser as Admin}
        onLogout={handleLogout}
      />
    );
  }

  return <LoginPage onLogin={handleLogin} />;
}

export default App;
