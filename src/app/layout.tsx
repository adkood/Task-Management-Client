// app/layout.tsx (Update)
import './globals.css';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import SocketStatus from '@/components/SocketStatus';
import ToastProvider from '@/components/providers/ToastProvider';


const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Task Manager',
  description: 'Real-time task management application',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <ToastProvider />
            <SocketProvider>
              {children}
            <SocketStatus />
          </SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}