"use client";

import { useEffect, useState } from "react";
import DashboardHome from "@/components/dashboard/DashboardHome";
import LandingPage from "@/components/landing/LandingPage";

export default function Home() {
  const [isElectron, setIsElectron] = useState<boolean | null>(null);

  useEffect(() => {
    // Check for Electron using the exposed API
    if (typeof window !== 'undefined' && window.electronAPI) {
      setIsElectron(true);
    } else {
      setIsElectron(false);
    }
  }, []);

  if (isElectron === null) {
    // Render nothing or a loading spinner while checking
    return <div className="h-screen w-full flex items-center justify-center bg-[#050505]">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
    </div>;
  }

  if (!isElectron) {
    return <LandingPage />;
  }

  return <DashboardHome />;
}
