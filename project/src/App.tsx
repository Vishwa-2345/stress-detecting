import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { Student, Staff, Admin, staffData } from './data/mockData';

function App() {
  const [currentUser, setCurrentUser] = useState<Student | Staff | Admin | null>(null);
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [staffDataState, setStaffDataState] = useState(staffData);

  const handleLogin = (user: any, role: string) => {
    setCurrentUser(user);
    setCurrentRole(role);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentRole(null);
  };

  const handleUpdateStaffRequests = (staffId: number, requestId: number) => {
    setStaffDataState((prevData) =>
      prevData.map((staff) => {
        if (staff.id === staffId) {
          return {
            ...staff,
            requests: staff.requests.map((req) =>
              req.id === requestId ? { ...req, status: 'accepted' as const } : req
            ),
          };
        }
        return staff;
      })
    );

    if (currentRole === 'staff' && currentUser && 'id' in currentUser) {
      const updatedStaff = staffDataState.find((s) => s.id === currentUser.id);
      if (updatedStaff) {
        setCurrentUser({
          ...updatedStaff,
          requests: updatedStaff.requests.map((req) =>
            req.id === requestId ? { ...req, status: 'accepted' as const } : req
          ),
        });
      }
    }
  };

  if (!currentUser || !currentRole) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (currentRole === 'student') {
    return <StudentDashboard user={currentUser as Student} onLogout={handleLogout} />;
  }

  if (currentRole === 'staff') {
    const staffUser = staffDataState.find((s) => s.id === (currentUser as Staff).id) || (currentUser as Staff);
    return <StaffDashboard user={staffUser} onLogout={handleLogout} />;
  }

  if (currentRole === 'admin') {
    return (
      <AdminDashboard
        user={currentUser as Admin}
        onLogout={handleLogout}
        onUpdateStaffRequests={handleUpdateStaffRequests}
      />
    );
  }

  return <LoginPage onLogin={handleLogin} />;
}

export default App;
