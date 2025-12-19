"use client";

import { useEffect } from "react";

export default function DynamicFavicon() {
  useEffect(() => {
    const updateFavicon = async () => {
      try {
        const res = await fetch("/api/seo/general");
        if (res.ok) {
          const data = await res.json();
          if (data.favicon) {
            // Update favicon
            let link = document.querySelector("link[rel~='icon']");
            if (!link) {
              link = document.createElement("link");
              link.rel = "icon";
              document.getElementsByTagName("head")[0].appendChild(link);
            }
            link.href = data.favicon;

            // Also update shortcut icon
            let shortcutIcon = document.querySelector("link[rel~='shortcut icon']");
            if (!shortcutIcon) {
              shortcutIcon = document.createElement("link");
              shortcutIcon.rel = "shortcut icon";
              document.getElementsByTagName("head")[0].appendChild(shortcutIcon);
            }
            shortcutIcon.href = data.favicon;
          }
        }
      } catch (err) {
        console.error("Favicon fetch error:", err);
      }
    };

    updateFavicon();
  }, []);

  return null;
}
