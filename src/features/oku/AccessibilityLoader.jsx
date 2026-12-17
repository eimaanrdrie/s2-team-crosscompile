// Feature: Easy Ordering (OKU)
// Owner: 2411065

import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { getAccessibilitySettings } from "./accessibilityService";

export default function AccessibilityLoader() {
  const { user } = useAuth();

  useEffect(() => {
    const targets = [document.body, document.documentElement];

    if (!user) {
      targets.forEach((el) => {
        el.classList.remove("oku-large-text", "oku-high-contrast");
      });
      return;
    }

    getAccessibilitySettings(user.uid)
      .then((data) => {
        const lt = data.largeText || false;
        const hc = data.highContrast || false;

        targets.forEach((el) => {
          if (lt) el.classList.add("oku-large-text");
          else el.classList.remove("oku-large-text");

          if (hc) el.classList.add("oku-high-contrast");
          else el.classList.remove("oku-high-contrast");
        });
      })
      .catch((err) => {
        console.error("Failed to load accessibility settings:", err);
      });
  }, [user]);

  return null;
}