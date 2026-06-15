"use client";

import React, { useEffect, useRef, useState } from "react";
import { productThinkingSteps } from "@/data/portfolio";

export default function RoughProductThinking() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(600);
  const [isDark, setIsDark] = useState(false);

  // Monitor theme
  useEffect(() => {
    const checkTheme = () => {
      const isDarkTheme = document.documentElement.classList.contains("dark");
      setIsDark(isDarkTheme);
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Monitor width
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(Math.max(entry.contentRect.width, 280));
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const height = 480;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    import("roughjs").then((roughModule) => {
      const rc = roughModule.default.canvas(canvas);

      // Colors
      const strokeColor = isDark ? "#d4d4d8" : "#27272a"; // Zinc-300 / Zinc-800
      const lineColor = isDark ? "#52525b" : "#d4d4d8"; // Zinc-600 / Zinc-300
      const accentBg = isDark ? "#1e1b4b" : "#e0e7ff"; // Indigo-950 / Indigo-100
      const textColor = isDark ? "#fafafa" : "#09090b";
      const descColor = isDark ? "#a1a1aa" : "#71717a";

      const startX = 35;
      const startY = 30;
      const spacingY = 60;

      // Draw vertical line
      rc.line(startX, startY, startX, startY + 6 * spacingY, {
        stroke: lineColor,
        strokeWidth: 2,
        roughness: 1.5,
      });

      productThinkingSteps.forEach((step, i) => {
        const y = startY + i * spacingY;

        // Draw node circle
        rc.circle(startX, y, 22, {
          stroke: strokeColor,
          strokeWidth: 1.5,
          fill: accentBg,
          fillStyle: "solid",
          roughness: 1,
        });

        // Draw number inside circle
        ctx.font = "bold 11px ui-sans-serif, system-ui, sans-serif";
        ctx.fillStyle = isDark ? "#818cf8" : "#4f46e5";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(step.step), startX, y);

        // Draw step text on the side
        ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
        ctx.fillStyle = textColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(step.title, startX + 24, y);
      });
    });
  }, [width, isDark]);

  return (
    <div ref={containerRef} className="w-full flex justify-center py-4 bg-zinc-50/30 dark:bg-zinc-950/10 border border-zinc-200/50 dark:border-zinc-800/40 rounded-xl">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block"
      />
    </div>
  );
}
