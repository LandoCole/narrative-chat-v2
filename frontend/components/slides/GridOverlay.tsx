'use client';

import { GridConfig } from '@/lib/slideTypes';

interface GridOverlayProps {
  grid: GridConfig;
  width: number;
  height: number;
  scale: number;
}

export function GridOverlay({ grid, width, height, scale }: GridOverlayProps) {
  if (!grid.enabled) return null;

  const cellWidth = (width - (grid.columns + 1) * grid.gap) / grid.columns;
  const cellHeight = (height - (grid.rows + 1) * grid.gap) / grid.rows;

  // Generate grid lines
  const verticalLines = [];
  const horizontalLines = [];

  // Vertical lines
  for (let i = 0; i <= grid.columns; i++) {
    const x = grid.gap + i * (cellWidth + grid.gap);
    verticalLines.push(
      <line
        key={`v-${i}`}
        x1={x * scale}
        y1={0}
        x2={x * scale}
        y2={height * scale}
        stroke="#e5e7eb"
        strokeWidth={1}
        strokeDasharray="4 4"
      />
    );
  }

  // Horizontal lines
  for (let i = 0; i <= grid.rows; i++) {
    const y = grid.gap + i * (cellHeight + grid.gap);
    horizontalLines.push(
      <line
        key={`h-${i}`}
        x1={0}
        y1={y * scale}
        x2={width * scale}
        y2={y * scale}
        stroke="#e5e7eb"
        strokeWidth={1}
        strokeDasharray="4 4"
      />
    );
  }

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width={width * scale}
      height={height * scale}
      style={{ zIndex: 0 }}
    >
      {verticalLines}
      {horizontalLines}
    </svg>
  );
}
