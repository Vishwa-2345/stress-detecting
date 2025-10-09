// import { useState } from 'react';
// import { motion } from 'framer-motion';
// import { Lock, Mail } from 'lucide-react';
// import { studentsData, staffData, adminData } from '../data/mockData';

// interface LoginPageProps {
//   onLogin: (user: any, role: string) => void;
// }

// export default function LoginPage({ onLogin }: LoginPageProps) {
//   const [selectedRole, setSelectedRole] = useState<'student' | 'staff' | 'admin'>('student');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');

//   const handleLogin = (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');

//     let user = null;
//     let role = '';

//     if (selectedRole === 'student') {
//       user = studentsData.find((s) => s.email === email && s.password === password);
//       role = 'student';
//     } else if (selectedRole === 'staff') {
//       user = staffData.find((s) => s.email === email && s.password === password);
//       role = 'staff';
//     } else if (selectedRole === 'admin') {
//       user = adminData.find((a) => a.email === email && a.password === password);
//       role = 'admin';
//     }

//     if (user) {
//       // Create a mock JWT token for the session
//       const mockToken = btoa(JSON.stringify({
//         userId: user.id,
//         email: user.email,
//         role: role,
//         name: (user as any).name || (user as any).full_name || user.email,
//         department: (user as any).department || 'General',
//         exp: Date.now() + (24 * 60 * 60 * 1000) // 24 hours from now
//       }));
      
//       // Store the token in localStorage
//       localStorage.setItem('authToken', mockToken);
//       localStorage.setItem('userRole', role);
//       localStorage.setItem('userId', user.id.toString());
      
//       onLogin(user, role);
//     } else {
//       setError('Invalid credentials. Please try again.');
//     }
//   };

//   const roleCards = [
//     { id: 'student', label: 'Student', icon: '🎓', color: 'from-blue-500 to-blue-600' },
//     { id: 'staff', label: 'Staff', icon: '👨‍🏫', color: 'from-green-500 to-green-600' },
//     { id: 'admin', label: 'Admin', icon: '👤', color: 'from-slate-600 to-slate-700' },
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="w-full max-w-md"
//       >
//         <div className="bg-white rounded-2xl shadow-xl p-8">
//           <div className="text-center mb-8">
//             <h1 className="text-3xl font-bold text-slate-800 mb-2">University Stress Detection</h1>
//             <p className="text-slate-600">Sign in to your account</p>
//           </div>

//           <div className="grid grid-cols-3 gap-3 mb-6">
//             {roleCards.map((role) => (
//               <button
//                 key={role.id}
//                 onClick={() => setSelectedRole(role.id as any)}
//                 className={`p-4 rounded-xl transition-all ${
//                   selectedRole === role.id
//                     ? `bg-gradient-to-br ${role.color} text-white shadow-lg scale-105`
//                     : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
//                 }`}
//               >
//                 <div className="text-3xl mb-2">{role.icon}</div>
//                 <div className="text-sm font-medium">{role.label}</div>
//               </button>
//             ))}
//           </div>

//           <form onSubmit={handleLogin} className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
//               <div className="relative">
//                 <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
//                 <input
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   placeholder="Enter your email"
//                   required
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
//               <div className="relative">
//                 <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
//                 <input
//                   type="password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   placeholder="Enter your password"
//                   required
//                 />
//               </div>
//             </div>

//             {error && (
//               <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
//               >
//                 {error}
//               </motion.div>
//             )}

//             <button
//               type="submit"
//               className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
//             >
//               Sign In
//             </button>

//             <button
//               type="button"
//               className="w-full py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
//             >
//               <svg className="w-5 h-5" viewBox="0 0 24 24">
//                 <path
//                   fill="currentColor"
//                   d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//                 />
//                 <path
//                   fill="currentColor"
//                   d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//                 />
//                 <path
//                   fill="currentColor"
//                   d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
//                 />
//                 <path
//                   fill="currentColor"
//                   d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
//                 />
//               </svg>
//               Continue with Google
//             </button>
//           </form>
// {/* 
//           <div className="mt-6 p-4 bg-slate-50 rounded-lg text-xs text-slate-600">
//             <p className="font-semibold mb-2">Demo Credentials:</p>
//             <p>Student: alice@student.com / student123</p>
//             <p>Staff: john@staff.com / staff123</p>
//             <p>Admin: admin@univ.com / admin123</p>
//           </div> */}
//         </div>
//       </motion.div>
//     </div>
//   );
// }
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail } from 'lucide-react';
import { studentsData, staffData, adminData } from '../data/mockData';

interface LoginPageProps {
  onLogin: (user: any, role: string) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [selectedRole, setSelectedRole] = useState<'student' | 'staff'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    let user = null;
    let role = '';

    if (selectedRole === 'student') {
      user = studentsData.find((s) => s.email === email && s.password === password);
      role = 'student';
    } else if (selectedRole === 'staff') {
      // allow staff login using staff or admin credentials (admin can log in from staff card)
      user = staffData.find((s) => s.email === email && s.password === password);
      if (user) {
        role = 'staff';
      } else {
        // check admin data as fallback so admins can sign in via Staff role
        user = adminData.find((a) => a.email === email && a.password === password);
        if (user) role = 'admin';
      }
    }

    if (user) {
      onLogin(user, role);
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  const roleCards = [
    { id: 'student', label: 'KITS Students', icon: '🎓', color: 'from-blue-500 to-blue-600' },
    { id: 'staff', label: 'Staffs & Others', icon: '👨‍🏫', color: 'from-green-500 to-green-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-stretch">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="hidden lg:flex w-1/3 bg-gradient-to-b from-white to-slate-100 items-center justify-center p-12"
      >
        <div className="w-full max-w-xs text-center">
          <div className="bg-white p-8 rounded-xl shadow-md mb-8">
            <div className="text-3xl font-bold text-slate-800">ES</div>
            <div className="text-slate-600">Edu Serve</div>
          </div>
          <div className="text-left text-sm text-slate-600">
            <p className="mb-2 font-semibold">Announcement for Students</p>
            <p className="text-xs">New Student's Eduserve Login URL</p>
            <a className="text-blue-600 text-xs" href="#">https://studentportal.eduserve.app</a>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full lg:w-2/3 flex items-center justify-center p-8"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-slate-800 mb-1">Select the role to <span className="text-blue-600">Login</span></h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {roleCards.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id as any)}
                className={`flex items-center gap-4 p-4 rounded-xl transition-all shadow-sm w-full text-left ${
                  selectedRole === role.id
                    ? `bg-gradient-to-br ${role.color} text-white scale-101`
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shadow-sm">{role.icon}</div>
                <div className="text-sm font-medium">{role.label}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Sign In
            </button>

            <button
              type="button"
              className="w-full py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>
          </form>

       
        </div>
      </motion.div>
    </div>
  );
}