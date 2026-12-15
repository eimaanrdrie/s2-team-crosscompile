// Feature: Easy Ordering (OKU)
// Owner: 2411065

import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { getAccessibilitySettings, updateAccessibilitySettings } from "./accessibilityService";

function applyClasses(largeText, highContrast) {
  const targets = [document.body, document.documentElement];

  targets.forEach((el) => {
    if (largeText) el.classList.add("oku-large-text");
    else el.classList.remove("oku-large-text");

    if (highContrast) el.classList.add("oku-high-contrast");
    else el.classList.remove("oku-high-contrast");
  });
}

export default function AccessibilityPage() {
  const { user } = useAuth();
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    getAccessibilitySettings(user.uid)
      .then((data) => {
        const lt = data.largeText || false;
        const hc = data.highContrast || false;
        setLargeText(lt);
        setHighContrast(hc);
        applyClasses(lt, hc);
      })
      .catch((err) => {
        console.error("Failed to load settings:", err);
        setErrorMsg("Could not load your saved settings.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  const handleToggle = async (type) => {
    setErrorMsg("");
    const newSettings = {
      largeText: type === "largeText" ? !largeText : largeText,
      highContrast: type === "highContrast" ? !highContrast : highContrast,
    };

    setLargeText(newSettings.largeText);
    setHighContrast(newSettings.highContrast);

    // Apply immediately, even before Firestore save completes
    applyClasses(newSettings.largeText, newSettings.highContrast);

    if (user) {
      try {
        await updateAccessibilitySettings(user.uid, newSettings);
      } catch (err) {
        console.error("Failed to save settings:", err);
        setErrorMsg("Could not save settings. Please try again or ask the lead to deploy rules.");
      }
    }
  };

  const handleReset = async () => {
    setErrorMsg("");
    setLargeText(false);
    setHighContrast(false);
    applyClasses(false, false);

    if (user) {
      try {
        await updateAccessibilitySettings(user.uid, { largeText: false, highContrast: false });
      } catch (err) {
        console.error("Failed to reset settings:", err);
        setErrorMsg("Could not reset settings on server.");
      }
    }
  };

  if (loading) return <div className="oku-loading">Loading settings...</div>;

  return (
    <div className="oku-page-wrapper">
      <div className="oku-card">
        <h1 className="oku-title">Accessibility Settings (OKU)</h1>
        <p className="oku-subtitle">Make CampusEats easier to read and use.</p>

        {errorMsg && (
          <p className="field-error" role="alert" style={{ color: "#dc2626", marginBottom: "1rem" }}>
            {errorMsg}
          </p>
        )}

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