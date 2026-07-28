import { useState, useEffect } from "react";

const MAX_CLICKS = 10;
const COOLDOWN_MS = 5 * 60 * 1000; // 5 mins

const MAX_DAILY_RECIPES = 30;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

const STORAGE_KEYS = {
  cooldownUntil: "recipeCooldownUntil",
  clickCount: "recipeClickCount",
  dailyResetAt: "recipeDailyResetAt",
  dailyCount: "recipeDailyCount",
};

export default function useRecipeRateLimit() {
  const [cooldownUntil, setCooldownUntil] = useState(null);
  const [remainingTime, setRemainingTime] = useState(0);
  const [dailyLimitUntil, setDailyLimitUntil] = useState(null);
  const [dailyRemainingTime, setDailyRemainingTime] = useState(0);

  // Restore any active limits from localStorage on mount
  useEffect(() => {
    const storedCooldown = localStorage.getItem(STORAGE_KEYS.cooldownUntil);
    if (storedCooldown && Date.now() < Number(storedCooldown)) {
      setCooldownUntil(Number(storedCooldown));
    } else {
      localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
      localStorage.removeItem(STORAGE_KEYS.clickCount);
    }

    const storedDailyReset = localStorage.getItem(STORAGE_KEYS.dailyResetAt);
    if (storedDailyReset && Date.now() < Number(storedDailyReset)) {
      const dailyCount = Number(
        localStorage.getItem(STORAGE_KEYS.dailyCount) || 0,
      );
      if (dailyCount >= MAX_DAILY_RECIPES) {
        setDailyLimitUntil(Number(storedDailyReset));
      }
    } else {
      localStorage.removeItem(STORAGE_KEYS.dailyResetAt);
      localStorage.removeItem(STORAGE_KEYS.dailyCount);
    }
  }, []);

  // Countdown ticker for short cooldown
  useEffect(() => {
    if (!cooldownUntil) return;

    const interval = setInterval(() => {
      const msLeft = cooldownUntil - Date.now();
      if (msLeft <= 0) {
        setCooldownUntil(null);
        setRemainingTime(0);
        localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
        localStorage.removeItem(STORAGE_KEYS.clickCount);
        clearInterval(interval);
      } else {
        setRemainingTime(msLeft);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownUntil]);

  // Countdown ticker for daily limit
  useEffect(() => {
    if (!dailyLimitUntil) return;

    const interval = setInterval(() => {
      const msLeft = dailyLimitUntil - Date.now();
      if (msLeft <= 0) {
        setDailyLimitUntil(null);
        setDailyRemainingTime(0);
        localStorage.removeItem(STORAGE_KEYS.dailyResetAt);
        localStorage.removeItem(STORAGE_KEYS.dailyCount);
        clearInterval(interval);
      } else {
        setDailyRemainingTime(msLeft);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [dailyLimitUntil]);

  // Call before generating a recipe; returns false if blocked
  function registerAttempt() {
    if (cooldownUntil && Date.now() < cooldownUntil) return false;
    if (dailyLimitUntil && Date.now() < dailyLimitUntil) return false;

    const currentCount =
      Number(localStorage.getItem(STORAGE_KEYS.clickCount) || 0) + 1;
    localStorage.setItem(STORAGE_KEYS.clickCount, currentCount);

    if (currentCount >= MAX_CLICKS) {
      const until = Date.now() + COOLDOWN_MS;
      localStorage.setItem(STORAGE_KEYS.cooldownUntil, until);
      setCooldownUntil(until);
    }

    let dailyResetAt = Number(localStorage.getItem(STORAGE_KEYS.dailyResetAt));
    if (!dailyResetAt || Date.now() >= dailyResetAt) {
      dailyResetAt = Date.now() + DAILY_WINDOW_MS;
      localStorage.setItem(STORAGE_KEYS.dailyResetAt, dailyResetAt);
      localStorage.setItem(STORAGE_KEYS.dailyCount, 0);
    }

    const dailyCount =
      Number(localStorage.getItem(STORAGE_KEYS.dailyCount) || 0) + 1;
    localStorage.setItem(STORAGE_KEYS.dailyCount, dailyCount);

    if (dailyCount >= MAX_DAILY_RECIPES) {
      localStorage.setItem(STORAGE_KEYS.dailyResetAt, dailyResetAt);
      setDailyLimitUntil(dailyResetAt);
    }

    return true;
  }

  return {
    cooldownActive: !!cooldownUntil,
    remainingTime,
    dailyLimitActive: !!dailyLimitUntil,
    dailyRemainingTime,
    dailyResetAt: dailyLimitUntil,
    registerAttempt,
  };
}
