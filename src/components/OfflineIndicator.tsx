import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-xl border border-[#D8DAD5] bg-white/95 px-3.5 py-2 text-xs font-medium text-[#161817] shadow-lg backdrop-blur-md dark:border-[#262D2A] dark:bg-[#131816]/95 dark:text-[#F2F4F2] md:bottom-5"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
      <span>Offline mode — quotes, solat times, and saved doa stay available</span>
    </div>
  );
};
