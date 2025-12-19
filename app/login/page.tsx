// app/login/page.tsx - FIXED VERSION
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authAPI, userAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);

  const addDebugLog = (log: string) => {
    console.log(log);
    setDebugLogs(prev => [...prev, `${new Date().toISOString()}: ${log}`]);
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  // Debug: Log auth state changes
  useEffect(() => {
    addDebugLog(`Auth State - user: ${user ? 'exists' : 'null'}, loading: ${authLoading}`);
  }, [user, authLoading]);

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading) {
      addDebugLog(`Redirecting to dashboard...`);
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);


  // app/login/page.tsx - Update onSubmit function
const onSubmit = async (data: LoginForm) => {
  setSubmitting(true);
  setError('');

  try {
    console.log('=== LOGIN START ===');
    
    // 1. Login
    console.log('Calling authAPI.login...');
    const loginResponse = await authAPI.login(data);
    console.log('Login response:', loginResponse.data);
    
    if (loginResponse.data?.status !== 'success') {
      throw new Error(loginResponse.data?.message || 'Login failed');
    }
    
    // 2. Wait a bit for cookies to be set
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 3. Refresh auth context
    console.log('Calling refreshUser...');
    await refreshUser();
    
    // 4. Check if user is now set
    console.log('User after refresh:', user);
    
    // 5. Add a delay and check again (state updates are async)
    setTimeout(() => {
      console.log('Checking user after timeout:', user);
      
      if (user) {
        console.log('User found, redirecting to dashboard...');
        router.push('/dashboard');
        router.refresh(); // Refresh server components
      } else {
        console.log('User still null, checking cookies...');
        
        // Fallback: Check if token cookie exists
        const hasTokenCookie = document.cookie.includes('token');
        console.log('Has token cookie?', hasTokenCookie);
        
        if (hasTokenCookie) {
          console.log('Token cookie exists, forcing redirect...');
          window.location.href = '/dashboard';
        } else {
          console.log('No token cookie either');
          setError('Login successful but authentication state not updated');
          setSubmitting(false);
        }
      }
    }, 500);
    
  } catch (err: any) {
    console.error('Login error:', err);
    setError(err.message || 'Login failed');
    setSubmitting(false);
  }
};

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Don't show form if already authenticated
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Sign in to Task Manager
          </h2>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <input
                {...register('username')}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your username"
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                {...register('password')}
                type="password"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center p-3 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={submitting || authLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </div>

          <div className="text-center" >
            <p className="text-sm text-red-600">
              Don't have an account?{' '}
              <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
                Register here
              </Link>
            </p>
          </div>
        </form>
      </div>
      </div>
  );
}

// // app/login/page.tsx
// 'use client';

// import { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import { authAPI } from '@/lib/api';
// import { useAuth } from '@/context/AuthContext';
// import { Loader2 } from 'lucide-react';
// import Link from 'next/link';

// const loginSchema = z.object({
//   username: z.string().min(1, 'Username is required'),
//   password: z.string().min(1, 'Password is required'),
// });

// type LoginForm = z.infer<typeof loginSchema>;

// export default function LoginPage() {
//   const router = useRouter();
//   const { user, loading: authLoading, refreshUser } = useAuth();
//   const [error, setError] = useState('');
//   const [submitting, setSubmitting] = useState(false);

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<LoginForm>({
//     resolver: zodResolver(loginSchema),
//   });

//   // Redirect if already logged in
//   useEffect(() => {
//     if (user && !authLoading) {
//       console.log('User authenticated, redirecting to dashboard...');
//       router.push('/dashboard');
//     }
//   }, [user, authLoading, router]);

//   const onSubmit = async (data: LoginForm) => {
//     setSubmitting(true);
//     setError('');

//     try {
//       console.log('Attempting login...');
      
//       // 1. Call login API
//       const response = await authAPI.login(data);
//       console.log('Login API response:', response);
      
//       // 2. Add a small delay to ensure cookies are set
//       await new Promise(resolve => setTimeout(resolve, 300));
      
//       // 3. Refresh the auth context to load user data
//       await refreshUser();
      
//       // 4. Force refresh server components
//       router.refresh();
      
//       // 5. IMPORTANT: Don't call router.push here
//       // Let the useEffect handle the redirect when user state updates
//       console.log('Login successful, auth context should update...');
      
//     } catch (err: any) {
//       console.error('Login error:', err);
//       setError(err.message || 'Login failed');
//       setSubmitting(false);
//     }
//     // Note: We don't setSubmitting(false) here because page will redirect
//   };

//   // Show loading while checking auth
//   if (authLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
//       </div>
//     );
//   }

//   // Don't show form if already authenticated (redirect will happen via useEffect)
//   if (user) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
//           <p className="text-gray-600">Redirecting to dashboard...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-md w-full space-y-8">
//         <div>
//           <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
//             Sign in to Task Manager
//           </h2>
//         </div>

//         <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
//           <div className="space-y-4">
//             <div>
//               <label htmlFor="username" className="block text-sm font-medium text-gray-700">
//                 Username
//               </label>
//               <input
//                 {...register('username')}
//                 type="text"
//                 className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//                 placeholder="Enter your username"
//               />
//               {errors.username && (
//                 <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
//               )}
//             </div>

//             <div>
//               <label htmlFor="password" className="block text-sm font-medium text-gray-700">
//                 Password
//               </label>
//               <input
//                 {...register('password')}
//                 type="password"
//                 className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//                 placeholder="Enter your password"
//               />
//               {errors.password && (
//                 <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
//               )}
//             </div>
//           </div>

//           {error && (
//             <div className="text-red-600 text-sm text-center p-3 bg-red-50 rounded-md">
//               {error}
//             </div>
//           )}

//           <div>
//             <button
//               type="submit"
//               disabled={submitting || authLoading} // Fixed variable name
//               className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               {submitting ? ( // Fixed variable name
//                 <>
//                   <Loader2 className="w-5 h-5 animate-spin mr-2" />
//                   Signing in...
//                 </>
//               ) : (
//                 'Sign in'
//               )}
//             </button>
//           </div>

//           <div className="text-center">
//             <p className="text-sm text-gray-600">
//               Don't have an account?{' '}
//               <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
//                 Register here
//               </Link>
//             </p>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }