
import React from 'react';
import { NavBar } from './NavBar';
import { BottomNav } from './BottomNav';

interface MainLayoutProps {
  children: React.ReactNode;
  hideNav?: boolean;
  hideBottomNav?: boolean;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ 
  children, 
  hideNav = false, 
  hideBottomNav = false 
}) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {!hideNav && <NavBar />}
      
      <main className="flex-grow pb-16">
        {children}
      </main>
      
      {!hideBottomNav && <BottomNav />}
    </div>
  );
};
