"use client";

import React, { useEffect, useRef, useState } from "react";

const STEPS = [
  "Requirement Understanding",
  "Workflow Design",
  "Development",
  "Validation",
  "Delivery",
];

export default function RoughHeroWorkflow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 100 });
  const [isDark, setIsDark] = useState(false);

  // Monitor theme
  useEffect(() => {
    const checkTheme = () => {
      const isDarkTheme = document.documentElement.classList.contains("dark");
      setIsDark(isDarkTheme);
    };

    // Initial check
    checkTheme();

    // Set up observer for changes to HTML class list
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Monitor container size
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        const isMobile = width < 768;
        setDimensions({
          width: Math.max(width, 280),
          height: isMobile ? 360 : 100,
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Draw workflow using Rough.js
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Clear canvas
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    const isMobile = dimensions.width < 768;

    // Load Rough.js dynamically to avoid SSR errors
    import("roughjs").then((roughModule) => {
      const roughCanvas = roughModule.default.canvas(canvas);

      // Colors based on theme
      const strokeColor = isDark ? "#d4d4d8" : "#27272a"; // Zinc-300 / Zinc-800
      const boxBgColor = isDark ? "#18181b" : "#f4f4f5"; // Zinc-900 / Zinc-100
      const accentColor = isDark ? "#818cf8" : "#4f46e5"; // Indigo-400 / Indigo-600
      const arrowColor = isDark ? "#52525b" : "#a1a1aa"; // Zinc-600 / Zinc-400

      if (isMobile) {
        // Vertical layout
        const boxWidth = Math.min(240, dimensions.width - 40);
        const boxHeight = 46;
        const gap = 24;
        const startX = (dimensions.width - boxWidth) / 2;
        const startY = 10;

        STEPS.forEach((step, i) => {
          const y = startY + i * (boxHeight + gap);

          // Draw hand-drawn box
          roughCanvas.rectangle(startX, y, boxWidth, boxHeight, {
            stroke: strokeColor,
            strokeWidth: 1.5,
            roughness: 1.2,
            fill: boxBgColor,
            fillStyle: "solid",
          });

          // Draw text
          ctx.font = "bold 11px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
          ctx.fillStyle = isDark ? "#fafafa" : "#09090b";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(step, startX + boxWidth / 2, y + boxHeight / 2);

          // Draw downward arrow to next box
          if (i < STEPS.length - 1) {
            const arrowStartX = startX + boxWidth / 2;
            const arrowStartY = y + boxHeight;
            const arrowEndY = arrowStartY + gap;

            roughCanvas.line(arrowStartX, arrowStartY, arrowStartX, arrowEndY, {
              stroke: arrowColor,
              strokeWidth: 1.5,
              roughness: 1.5,
            });

            // Arrowhead
            roughCanvas.line(arrowStartX - 5, arrowEndY - 8, arrowStartX, arrowEndY, {
              stroke: arrowColor,
              strokeWidth: 1.5,
              roughness: 1,
            });
            roughCanvas.line(arrowStartX + 5, arrowEndY - 8, arrowStartX, arrowEndY, {
              stroke: arrowColor,
              strokeWidth: 1.5,
              roughness: 1,
            });
          }
        });
      } else {
        // Horizontal layout
        const boxWidth = 130;
        const boxHeight = 46;
        const totalBoxWidth = STEPS.length * boxWidth;
        const remainingWidth = dimensions.width - totalBoxWidth;
        const gap = Math.min(45, Math.max(15, remainingWidth / (STEPS.length + 1)));
        const totalWidth = totalBoxWidth + (STEPS.length - 1) * gap;
        const startX = (dimensions.width - totalWidth) / 2;
        const y = (dimensions.height - boxHeight) / 2;

        STEPS.forEach((step, i) => {
          const x = startX + i * (boxWidth + gap);

          // Draw hand-drawn box
          roughCanvas.rectangle(x, y, boxWidth, boxHeight, {
            stroke: strokeColor,
            strokeWidth: 1.5,
            roughness: 1.2,
            fill: boxBgColor,
            fillStyle: "solid",
          });

          // Draw text - wrap if too long
          ctx.font = "bold 10px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
          ctx.fillStyle = isDark ? "#fafafa" : "#09090b";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          if (step.includes(" ")) {
            const parts = step.split(" ");
            ctx.fillText(parts[0], x + boxWidth / 2, y + boxHeight / 2 - 6);
            ctx.fillText(parts[1], x + boxWidth / 2, y + boxHeight / 2 + 6);
          } else {
            ctx.fillText(step, x + boxWidth / 2, y + boxHeight / 2);
          }

          // Draw rightward arrow to next box
          if (i < STEPS.length - 1) {
            const arrowStartX = x + boxWidth;
            const arrowStartY = y + boxHeight / 2;
            const arrowEndX = arrowStartX + gap;

            roughCanvas.line(arrowStartX, arrowStartY, arrowEndX, arrowStartY, {
              stroke: arrowColor,
              strokeWidth: 1.5,
              roughness: 1.5,
            });

            // Arrowhead
            roughCanvas.line(arrowEndX - 8, arrowStartY - 4, arrowEndX, arrowStartY, {
              stroke: arrowColor,
              strokeWidth: 1.5,
              roughness: 1,
            });
            roughCanvas.line(arrowEndX - 8, arrowStartY + 4, arrowEndX, arrowStartY, {
              stroke: arrowColor,
              strokeWidth: 1.5,
              roughness: 1,
            });
          }
        });
      }
    });
  }, [dimensions, isDark]);

  return (
    <div ref={containerRef} className="w-full select-none flex justify-center py-4 bg-zinc-50/30 dark:bg-zinc-950/10 border border-zinc-200/50 dark:border-zinc-800/40 rounded-xl">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block"
      />
    </div>
  );
}
