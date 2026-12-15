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
    if (!user) {
      setLoading(false);
      return;
    }

    getAccessibilitySettings(user.uid)
      .then((data) => {
        setLargeText(data.largeText || false);
        setHighContrast(data.highContrast || false);
        
        if (data.largeText) document.body.classList.add("oku-large-text");
        if (data.highContrast) document.body.classList.add("oku-high-contrast");
      })
      .catch((err) => {
        console.error("Failed to load settings:", err);
      })
      .finally(() => {
        setLoading(false); // Pastikan dia sentiasa berhenti loading
      });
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

   if (loading) return <div className="oku-loading">Loading settings...</div>;

  return (
    <div className="oku-page-wrapper">
      <div className="oku-card">
        <h1 className="oku-title">Accessibility Settings (OKU)</h1>
        <p className="oku-subtitle">Make CampusEats easier to read and use.</p>

        <div className="oku-option-row">
          <div className="oku-option-text">
            <strong>Enable Large Text</strong>
            <span>Increases font size across the entire app.</span>
          </div>
          <label className="oku-switch">
            <input 
              type="checkbox" 
              checked={largeText} 
              onChange={() => handleToggle("largeText")}
            />
            <span className="oku-slider"></span>
          </label>
        </div>

        <div className="oku-option-row">
          <div className="oku-option-text">
            <strong>Enable High Contrast</strong>
            <span>Uses bright yellow text on a dark background.</span>
          </div>
          <label className="oku-switch">
            <input 
              type="checkbox" 
              checked={highContrast} 
              onChange={() => handleToggle("highContrast")}
            />
            <span className="oku-slider"></span>
          </label>
        </div>

        <div className="oku-actions">
          <button className="oku-reset-btn" onClick={handleReset}>
            Reset to Default
          </button>
        </div>
      </div>
    </div>
  );
}