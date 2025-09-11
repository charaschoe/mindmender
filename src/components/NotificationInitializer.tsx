"use client";

import { useEffect } from 'react';
import { initializeNotifications } from '@/lib/notifications';

export default function NotificationInitializer() {
  useEffect(() => {
    // Initialize notifications when the app loads
    initializeNotifications();
  }, []);

  return null; // This component doesn't render anything
}