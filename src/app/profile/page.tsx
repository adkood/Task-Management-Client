// app/profile/page.tsx
'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { userAPI } from '@/lib/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
// Import toast functions
import { toastSuccess, toastError } from '@/lib/toast';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  bio: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

function ProfileContent() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  // Remove success and error states since we'll use toast
  // const [success, setSuccess] = useState('');
  // const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
    },
  });

  // Update form when user data changes
  useState(() => {
    if (user) {
      reset({
        name: user.name || '',
        bio: user.bio || '',
      });
    }
  });

  const onSubmit = async (data: ProfileForm) => {
    setLoading(true);

    try {
      await userAPI.updateProfile(data);
      await refreshUser();
      
      // Show success toast
      toastSuccess('Profile updated successfully!');
      
    } catch (err: any) {
      console.error('Profile update error:', err);
      
      // Show error toast
      toastError(
        'Failed to update profile',
        err.message || 'Please try again'
      );
      
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-2">Manage your account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Profile info */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Edit Profile</h2>
            
            {/* Removed success and error alerts since we use toast */}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  {...register('name')}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  {...register('bio')}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Tell us about yourself"
                />
                <p className="mt-1 text-sm text-gray-500">Optional - tell others about yourself</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={user.username}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                />
                <p className="mt-1 text-sm text-gray-500">Username cannot be changed</p>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right column - Account info */}
        <div>
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Account Information</h2>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Member Since</p>
                <p className="text-gray-900">
                  {format(new Date(user.createdAt), 'MMMM d, yyyy')}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Last Updated</p>
                <p className="text-gray-900">
                  {format(new Date(user.updatedAt), 'MMMM d, yyyy')}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">User ID</p>
                <p className="text-gray-900 font-mono text-sm">{user.id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ProfileContent />
        </div>
      </div>
    </ProtectedRoute>
  );
}

// // app/profile/page.tsx
// 'use client';

// import { useState } from 'react';
// import ProtectedRoute from '@/components/auth/ProtectedRoute';
// import Navbar from '@/components/layout/Navbar';
// import { useAuth } from '@/context/AuthContext';
// import { userAPI } from '@/lib/api';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
// import { format } from 'date-fns';

// const profileSchema = z.object({
//   name: z.string().min(1, 'Name is required'),
//   bio: z.string().optional(),
// });

// type ProfileForm = z.infer<typeof profileSchema>;

// function ProfileContent() {
//   const { user, refreshUser } = useAuth();
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState('');
//   const [error, setError] = useState('');

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<ProfileForm>({
//     resolver: zodResolver(profileSchema),
//     defaultValues: {
//       name: user?.name || '',
//       bio: user?.bio || '',
//     },
//   });

//   const onSubmit = async (data: ProfileForm) => {
//   setLoading(true);
//   setSuccess('');
//   setError('');

//   try {
//     const response = await userAPI.updateProfile(data);
//     await refreshUser();
//     setSuccess('Profile updated successfully!');
//   } catch (err: any) {
//     setError(err.message || 'Failed to update profile');
//   } finally {
//     setLoading(false);
//   }
// };

//   if (!user) return null;

//   return (
//     <div className="max-w-4xl mx-auto">
//       <div className="mb-8">
//         <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
//         <p className="text-gray-600 mt-2">Manage your account information</p>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//         {/* Left column - Profile info */}
//         <div className="lg:col-span-2">
//           <div className="bg-white rounded-lg shadow border p-6">
//             <h2 className="text-lg font-semibold text-gray-900 mb-6">Edit Profile</h2>
            
//             {success && (
//               <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
//                 <div className="flex items-center">
//                   <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
//                   <p className="text-green-700">{success}</p>
//                 </div>
//               </div>
//             )}

//             {error && (
//               <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
//                 <div className="flex items-center">
//                   <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
//                   <p className="text-red-700">{error}</p>
//                 </div>
//               </div>
//             )}

//             <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
//               <div>
//                 <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
//                   Full Name *
//                 </label>
//                 <input
//                   {...register('name')}
//                   type="text"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//                 />
//                 {errors.name && (
//                   <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
//                 )}
//               </div>

//               <div>
//                 <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
//                   Bio
//                 </label>
//                 <textarea
//                   {...register('bio')}
//                   rows={4}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//                   placeholder="Tell us about yourself"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Username
//                 </label>
//                 <input
//                   type="text"
//                   value={user.username}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
//                 />
//                 <p className="mt-1 text-sm text-gray-500">Username cannot be changed</p>
//               </div>

//               <div className="pt-4">
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
//                 >
//                   {loading ? (
//                     <>
//                       <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     'Save Changes'
//                   )}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>

//         {/* Right column - Account info */}
//         <div>
//           <div className="bg-white rounded-lg shadow border p-6">
//             <h2 className="text-lg font-semibold text-gray-900 mb-6">Account Information</h2>
            
//             <div className="space-y-4">
//               <div>
//                 <p className="text-sm font-medium text-gray-500">Member Since</p>
//                 <p className="text-gray-900">
//                   {format(new Date(user.createdAt), 'MMMM d, yyyy')}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-sm font-medium text-gray-500">Last Updated</p>
//                 <p className="text-gray-900">
//                   {format(new Date(user.updatedAt), 'MMMM d, yyyy')}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-sm font-medium text-gray-500">User ID</p>
//                 <p className="text-gray-900 font-mono text-sm">{user.id}</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function ProfilePage() {
//   return (
//     <ProtectedRoute>
//       <div className="min-h-screen bg-gray-50">
//         <Navbar />
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           <ProfileContent />
//         </div>
//       </div>
//     </ProtectedRoute>
//   );
// }