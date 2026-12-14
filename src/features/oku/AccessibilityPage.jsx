// Feature: Easy Ordering (OKU)
// Owner: 2411065

import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth"; // Pastikan nama fail hook ni betul
import { getAccessibilitySettings, updateAccessibilitySettings } from "./accessibilityService";

export default function AccessibilityPage() {
  const { user } = useAuth();
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. Ambil setting dari Firebase bila page dibuka
  useEffect(() => {
    if (user) {
      getAccessibilitySettings(user.uid).then((data) => {
        setLargeText(data.largeText || false);
        setHighContrast(data.highContrast || false);
        setLoading(false);
        
        // Terapkan class CSS kalau setting dah aktif
        if (data.largeText) document.body.classList.add("oku-large-text");
        if (data.highContrast) document.body.classList.add("oku-high-contrast");
      });
    }
  }, [user]);

  // 2. Fungsi bila user tekan butang toggle
  const handleToggle = async (type) => {
    const newSettings = {
      largeText: type === "largeText" ? !largeText : largeText,
      highContrast: type === "highContrast" ? !highContrast : highContrast,
    };

    setLargeText(newSettings.largeText);
    setHighContrast(newSettings.highContrast);

    // Simpan ke Firebase
    if (user) {
      await updateAccessibilitySettings(user.uid, newSettings);
    }

    // Ubah CSS pada body app secara 'live'
    if (newSettings.largeText) {
      document.body.classList.add("oku-large-text");
    } else {
      document.body.classList.remove("oku-large-text");
    }

    if (newSettings.highContrast) {
      document.body.classList.add("oku-high-contrast");
    } else {
      document.body.classList.remove("oku-high-contrast");
    }
  };

  // 3. Fungsi Reset
  const handleReset = async () => {
    setLargeText(false);
    setHighContrast(false);
    document.body.classList.remove("oku-large-text");
    document.body.classList.remove("oku-high-contrast");
    
    if (user) {
      await updateAccessibilitySettings(user.uid, { largeText: false, highContrast: false });
    }
  };

  if (loading) return <div>Loading settings...</div>;

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto" }}>
      <h1>Accessibility Settings (OKU)</h1>
      <p>Make the app easier to read and use.</p>

      <div style={{ margin: "20px 0", fontSize: "1.2rem" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
          <input 
            type="checkbox" 
            checked={largeText} 
            onChange={() => handleToggle("largeText")}
            style={{ width: "24px", height: "24px" }}
          />
          Enable Large Text
        </label>
      </div>

      <div style={{ margin: "20px 0", fontSize: "1.2rem" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
          <input 
            type="checkbox" 
            checked={highContrast} 
            onChange={() => handleToggle("highContrast")}
            style={{ width: "24px", height: "24px" }}
          />
          Enable High Contrast
        </label>
      </div>

      <button 
        onClick={handleReset}
        style={{ padding: "10px 20px", backgroundColor: "#ff4d4d", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", marginTop: "20px" }}
      >
        Reset to Default
      </button>
    </div>
  );
}