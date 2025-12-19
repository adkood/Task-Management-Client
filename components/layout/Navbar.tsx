// components/layout/Navbar.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Home, 
  CheckSquare, 
  User as UserIcon,
  Menu, 
  X,
  LogOut
} from 'lucide-react';
import Notifications from './Notifications';
import { toastSuccess, toastInfo } from '@/lib/toast';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/tasks', label: 'Tasks', icon: CheckSquare },
    { href: '/profile', label: 'Profile', icon: UserIcon },
  ];

  const isActive = (path: string) => pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
      toastSuccess('Logged out', 'You have been successfully logged out');
      router.push('/login');
    } catch (error: any) {
      console.error('Logout error:', error);
      toastInfo('Logout failed', 'Please try again');
    }
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link 
                href="/dashboard" 
                className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
              >
                TaskManager
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors cursor-pointer ${
                    isActive(item.href)
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right side - User info and actions */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <Notifications />
            </div>

            {/* User dropdown */}
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">@{user.username}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center cursor-pointer hover:bg-blue-200 transition-colors">
                <Link href="/profile">
                  <UserIcon className="w-5 h-5 text-blue-600" />
                </Link>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden space-x-2">
            {/* Mobile Notifications */}
            <div className="relative">
              <Notifications />
            </div>
            
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              {isMenuOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="sm:hidden border-t">
          <div className="pt-2 pb-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors cursor-pointer ${
                  isActive(item.href)
                    ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <div className="flex items-center">
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.label}
                </div>
              </Link>
            ))}
            <div className="border-t pt-4 pb-3">
              <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  <Link 
                    href="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center cursor-pointer hover:bg-blue-200 transition-colors"
                  >
                    <UserIcon className="w-6 h-6 text-blue-600" />
                  </Link>
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-gray-800">{user.name}</div>
                  <div className="text-sm font-medium text-gray-500">@{user.username}</div>
                </div>
              </div>
              <div className="mt-3 px-2 space-y-1">
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer flex items-center"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

// // components/layout/Navbar.tsx
// 'use client';

// import { useState } from 'react';
// import Link from 'next/link';
// import { usePathname } from 'next/navigation';
// import { useAuth } from '@/context/AuthContext';
// import { 
//   Home, 
//   CheckSquare, 
//   User as UserIcon,
//   Menu, 
//   X,
//   LogOut
// } from 'lucide-react';
// import Notifications from './Notifications';

// export default function Navbar() {
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const { user, logout } = useAuth();
//   const pathname = usePathname();

//   const navItems = [
//     { href: '/dashboard', label: 'Dashboard', icon: Home },
//     { href: '/tasks', label: 'Tasks', icon: CheckSquare },
//     { href: '/profile', label: 'Profile', icon: UserIcon },
//   ];

//   const isActive = (path: string) => pathname === path;

//   if (!user) return null;

//   return (
//     <nav className="bg-white shadow-sm border-b">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex justify-between h-16">
//           {/* Left side - Logo and Navigation */}
//           <div className="flex items-center">
//             <div className="flex-shrink-0 flex items-center">
//               <Link href="/dashboard" className="text-xl font-bold text-blue-600">
//                 TaskManager
//               </Link>
//             </div>
            
//             {/* Desktop Navigation */}
//             <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
//               {navItems.map((item) => (
//                 <Link
//                   key={item.href}
//                   href={item.href}
//                   className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
//                     isActive(item.href)
//                       ? 'text-blue-600 border-b-2 border-blue-600'
//                       : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                   }`}
//                 >
//                   <item.icon className="w-4 h-4 mr-2" />
//                   {item.label}
//                 </Link>
//               ))}
//             </div>
//           </div>

//           {/* Right side - User info and actions */}
//           <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
//             {/* Notifications */}
//             <div className="relative">
//               <Notifications />
//             </div>

//             {/* User dropdown */}
//             <div className="flex items-center space-x-3">
//               <div className="text-right">
//                 <p className="text-sm font-medium text-gray-900">{user.name}</p>
//                 <p className="text-xs text-gray-500">@{user.username}</p>
//               </div>
//               <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
//                 <UserIcon className="w-5 h-5 text-blue-600" />
//               </div>
//               <button
//                 onClick={logout}
//                 className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 hover:text-gray-900"
//                 title="Logout"
//               >
//                 <LogOut className="w-4 h-4" />
//               </button>
//             </div>
//           </div>

//           {/* Mobile menu button */}
//           <div className="flex items-center sm:hidden space-x-2">
//             {/* Mobile Notifications */}
//             <div className="relative">
//               <Notifications />
//             </div>
            
//             <button
//               onClick={() => setIsMenuOpen(!isMenuOpen)}
//               className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
//             >
//               {isMenuOpen ? (
//                 <X className="block h-6 w-6" />
//               ) : (
//                 <Menu className="block h-6 w-6" />
//               )}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Mobile menu */}
//       {isMenuOpen && (
//         <div className="sm:hidden border-t">
//           <div className="pt-2 pb-3 space-y-1">
//             {navItems.map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`block pl-3 pr-4 py-2 text-base font-medium ${
//                   isActive(item.href)
//                     ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600'
//                     : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
//                 }`}
//                 onClick={() => setIsMenuOpen(false)}
//               >
//                 <div className="flex items-center">
//                   <item.icon className="w-5 h-5 mr-3" />
//                   {item.label}
//                 </div>
//               </Link>
//             ))}
//             <div className="border-t pt-4 pb-3">
//               <div className="flex items-center px-4">
//                 <div className="flex-shrink-0">
//                   <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
//                     <UserIcon className="w-6 h-6 text-blue-600" />
//                   </div>
//                 </div>
//                 <div className="ml-3">
//                   <div className="text-base font-medium text-gray-800">{user.name}</div>
//                   <div className="text-sm font-medium text-gray-500">@{user.username}</div>
//                 </div>
//               </div>
//               <div className="mt-3 px-2 space-y-1">
//                 <button
//                   onClick={() => {
//                     logout();
//                     setIsMenuOpen(false);
//                   }}
//                   className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 flex items-center"
//                 >
//                   <LogOut className="w-5 h-5 mr-3" />
//                   Logout
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </nav>
//   );
// }