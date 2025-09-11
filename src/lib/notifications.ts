// Notification system for MindMender daily reminders and streaks
// Handles browser notifications and reminder scheduling

export interface NotificationSettings {
  enabled: boolean;
  dailyReminderTime: string; // HH:MM format
  streakReminders: boolean;
  achievementNotifications: boolean;
  weeklySummary: boolean;
}

export interface StreakReminder {
  id: string;
  type: 'streak_endanger' | 'streak_recovery' | 'daily_reminder' | 'achievement_unlock';
  title: string;
  message: string;
  scheduledTime: number;
  sent: boolean;
}

const STORAGE_KEY = "mindmender_notifications";

export function getNotificationSettings(): NotificationSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load notification settings:", error);
  }

  // Default settings
  return {
    enabled: false,
    dailyReminderTime: "19:00",
    streakReminders: true,
    achievementNotifications: true,
    weeklySummary: true,
  };
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save notification settings:", error);
  }
}

export function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return Promise.resolve('denied');
  }

  if (Notification.permission === 'granted') {
    return Promise.resolve('granted');
  }

  if (Notification.permission === 'denied') {
    return Promise.resolve('denied');
  }

  return Notification.requestPermission();
}

export function sendNotification(title: string, options?: NotificationOptions): void {
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      ...options,
    });

    // Auto-close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);
  }
}

export function scheduleDailyReminder(): void {
  const settings = getNotificationSettings();
  if (!settings.enabled || !settings.dailyReminderTime) return;

  const [hours, minutes] = settings.dailyReminderTime.split(':').map(Number);
  const now = new Date();
  const reminderTime = new Date(now);
  reminderTime.setHours(hours, minutes, 0, 0);

  // If the time has already passed today, schedule for tomorrow
  if (reminderTime <= now) {
    reminderTime.setDate(reminderTime.getDate() + 1);
  }

  const timeUntilReminder = reminderTime.getTime() - now.getTime();

  setTimeout(() => {
    sendNotification("🧠 MindMender Daily Reminder", {
      body: "Time for your daily brain training session! Keep your streak going! 🔥",
      tag: "daily-reminder",
    });

    // Schedule next reminder for tomorrow
    setTimeout(() => {
      scheduleDailyReminder();
    }, 24 * 60 * 60 * 1000); // 24 hours
  }, timeUntilReminder);
}

export function checkStreakStatus(): void {
  const settings = getNotificationSettings();
  if (!settings.enabled || !settings.streakReminders) return;

  // Get user's current streak data
  const streakData = getStreakData();

  if (!streakData.lastPlayed) return;

  const now = new Date();
  const lastPlayed = new Date(streakData.lastPlayed);
  const hoursSinceLastPlay = (now.getTime() - lastPlayed.getTime()) / (1000 * 60 * 60);

  // If streak is in danger (played yesterday but not today)
  if (hoursSinceLastPlay >= 24 && hoursSinceLastPlay < 48 && streakData.currentStreak > 0) {
    sendNotification("🔥 Streak in Danger!", {
      body: `You've played ${streakData.currentStreak} days in a row! Don't break your streak - play today!`,
      tag: "streak-danger",
    });
  }

  // If streak was broken (missed more than 1 day)
  if (hoursSinceLastPlay >= 48 && streakData.currentStreak > 0) {
    // Reset streak and notify
    saveStreakData({
      ...streakData,
      currentStreak: 0,
      lastPlayed: null,
    });

    sendNotification("💔 Streak Broken", {
      body: `Your ${streakData.currentStreak}-day streak has ended. Start a new one today! 💪`,
      tag: "streak-broken",
    });
  }
}

export function notifyAchievementUnlock(achievement: { id: string; title: string; description: string }): void {
  const settings = getNotificationSettings();
  if (!settings.enabled || !settings.achievementNotifications) return;

  sendNotification("🏆 Achievement Unlocked!", {
    body: `${achievement.title}: ${achievement.description}`,
    tag: "achievement",
  });
}

export function sendWeeklySummary(): void {
  const settings = getNotificationSettings();
  if (!settings.enabled || !settings.weeklySummary) return;

  // Calculate weekly stats
  const weeklyStats = getWeeklyStats();

  const summaryMessage = `This week: ${weeklyStats.totalGames} games played, ${weeklyStats.averageScore} avg score, ${weeklyStats.currentStreak}-day streak!`;

  sendNotification("📊 Weekly MindMender Summary", {
    body: summaryMessage,
    tag: "weekly-summary",
  });
}

// Helper functions
function getStreakData() {
  try {
    const stored = localStorage.getItem("mindmender_stats");
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load streak data:", error);
  }
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastPlayed: null,
  };
}

function saveStreakData(data: { currentStreak: number; longestStreak: number; lastPlayed: string | null }): void {
	console.log("[DEBUG] saveStreakData called with data:", data);
  try {
    localStorage.setItem("mindmender_stats", JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save streak data:", error);
  }
}

function getWeeklyStats() {
  // Simplified weekly stats calculation
  const streakData = getStreakData();
  return {
    totalGames: 0, // Would need to calculate from scores
    averageScore: 0, // Would need to calculate from scores
    currentStreak: streakData.currentStreak,
  };
}

// Initialize notification system
export function initializeNotifications(): void {
  const settings = getNotificationSettings();

  if (settings.enabled) {
    // Request permission if not already granted
    requestNotificationPermission().then(permission => {
      if (permission === 'granted') {
        scheduleDailyReminder();

        // Check streak status every hour
        setInterval(checkStreakStatus, 60 * 60 * 1000);

        // Send weekly summary every Sunday at 9 AM
        scheduleWeeklySummary();
      }
    });
  }
}

function scheduleWeeklySummary(): void {
  const now = new Date();
  const nextSunday = new Date(now);
  nextSunday.setDate(now.getDate() + (7 - now.getDay()));
  nextSunday.setHours(9, 0, 0, 0);

  if (nextSunday <= now) {
    nextSunday.setDate(nextSunday.getDate() + 7);
  }

  const timeUntilSummary = nextSunday.getTime() - now.getTime();

  setTimeout(() => {
    sendWeeklySummary();
    // Schedule next weekly summary
    setTimeout(() => scheduleWeeklySummary(), 7 * 24 * 60 * 60 * 1000);
  }, timeUntilSummary);
}

export function getStreakMotivation(): string {
  const streakData = getStreakData();
  const streak = streakData.currentStreak;

  if (streak === 0) {
    return "Start your first streak today! 🔥";
  } else if (streak < 3) {
    return `You're on a ${streak}-day streak! Keep it going! 💪`;
  } else if (streak < 7) {
    return `${streak} days strong! You're building great habits! 🚀`;
  } else if (streak < 14) {
    return `Amazing ${streak}-day streak! You're unstoppable! ⚡`;
  } else if (streak < 30) {
    return `${streak} days of brilliance! Consistency is key! 🧠`;
  } else {
    return `LEGENDARY ${streak}-day streak! You're a mind training master! 👑`;
  }
}

export function getNextMilestone(currentStreak: number): { milestone: number; daysLeft: number } {
  const milestones = [3, 7, 14, 21, 30, 50, 100];
  const nextMilestone = milestones.find(milestone => milestone > currentStreak) || currentStreak + 10;
  return {
    milestone: nextMilestone,
    daysLeft: nextMilestone - currentStreak,
  };
}