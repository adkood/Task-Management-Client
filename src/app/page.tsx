'use client'

// import { testAPIStructure } from '@/utils/testAPI';
import { redirect } from 'next/navigation';
// import { useEffect } from 'react';

export default function HomePage() {

   // *** for testing API structure  ***

  // useEffect(() => {
  //   // Only run in development
  //   // if (process.env.NODE_ENV === 'development') {
  //     console.log('Running API structure test...');
  //     testAPIStructure();
  //   // }
  // }, []);

  redirect('/login');
}