// Feature: Easy Ordering (OKU)
// Owner: 2411065
import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { getAccessibilitySettings } from "./accessibilityService";

export default function AccessibilityLoader() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      // Kalau logout, buang class
      document.body.classList.remove("oku-large-text", "oku-high-contrast");
      return;
    }

    getAccessibilitySettings(user.uid).then((data) => {
      if (data.largeText) document.body.classList.add("oku-large-text");
      else document.body.classList.remove("oku-large-text");

      if (data.highContrast) document.body.classList.add("oku-high-contrast");
      else document.body.classList.remove("oku-high-contrast");
    });
  }, [user]);

  return null; // Komponen ni tak papar apa-apa, dia cuma load setting
}