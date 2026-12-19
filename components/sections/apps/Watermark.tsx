import React from "react";
import {
  Anchor,
  AudioWaveform,
  CarTaxiFront,
  ChessKnight,
  ClipboardList,
  DraftingCompass,
  GitBranch,
  HeartHandshake,
  Hourglass,
  ImageOff,
  Mic,
  Plug,
  Route,
  ScanSearch,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { WatermarkIcon } from "@/data/apps";

/** One lucide icon per product: the shape that stands for what it does. */
export const WATERMARK_ICONS: Record<WatermarkIcon, LucideIcon> = {
  hourglass: Hourglass,
  route: Route,
  knight: ChessKnight,
  branch: GitBranch,
  blueprint: DraftingCompass,
  heart: HeartHandshake,
  anchor: Anchor,
  bolt: Zap,
  imageLock: ImageOff,
  mic: Mic,
  clipboard: ClipboardList,
  lens: ScanSearch,
  plug: Plug,
  taxi: CarTaxiFront,
  wave: AudioWaveform,
};

interface WatermarkProps {
  icon: WatermarkIcon;
  className?: string;
  strokeWidth?: number;
}

export default function Watermark({ icon, className, strokeWidth = 1.25 }: WatermarkProps) {
  const Icon = WATERMARK_ICONS[icon];
  return <Icon aria-hidden="true" focusable="false" strokeWidth={strokeWidth} className={className} />;
}
