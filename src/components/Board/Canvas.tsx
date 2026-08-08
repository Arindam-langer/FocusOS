'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useBoardStore } from '@/store/useBoardStore';

const GRID_SIZE = 24;

// Dot grid pattern that scales with zoom
function GridBackground({ offsetX, offsetY, zoom }: { offsetX: number; offsetY: number; zoom: number }) {
  const scaledGrid = GRID_SIZE * zoom;
  const dotSize = Math.max(0.5, 1 * zoom);

  const bgX = offsetX % scaledGrid;
  const bgY = offsetY % scaledGrid;

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.08) ${dotSize}px, transparent ${dotSize}px)`,
        backgroundSize: `${scaledGrid}px ${scaledGrid}px`,
        backgroundPosition: `${bgX}px ${bgY}px`,
      }}
    />
  );
}

// Zoom level indicator
function ZoomIndicator({ zoom, onReset }: { zoom: number; onReset: () => void }) {
  return (
    <button
      onClick={onReset}
      className="absolute bottom-4 right-4 z-20 px-3 py-1.5 bg-[#18181b]/80 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors cursor-pointer backdrop-blur-sm"
      title="Click to reset view"
    >
      {Math.round(zoom * 100)}%
    </button>
  );
}

export function Canvas({ children }: { children?: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { offsetX, offsetY, zoom, setOffset, setZoom, resetView, selectObject } = useBoardStore();

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOffsetStart, setPanOffsetStart] = useState({ x: 0, y: 0 });

  // -- Wheel Zoom --
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      const newZoom = zoom * (1 + delta);
      setZoom(newZoom, e.clientX, e.clientY);
    },
    [zoom, setZoom]
  );

  // -- Pan via middle-click or space+click --
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Middle mouse button (1) or left button on empty canvas
      if (e.button === 1 || (e.button === 0 && e.target === containerRef.current)) {
        e.preventDefault();
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        setPanOffsetStart({ x: offsetX, y: offsetY });
        selectObject(null);
      }
    },
    [offsetX, offsetY, selectObject]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isPanning) return;
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      setOffset(panOffsetStart.x + dx, panOffsetStart.y + dy);
    },
    [isPanning, panStart, panOffsetStart, setOffset]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Spacebar pan support
  const [isSpaceHeld, setIsSpaceHeld] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpaceHeld) {
        // Only activate if not typing in an input
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
        e.preventDefault();
        setIsSpaceHeld(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpaceHeld(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isSpaceHeld]);

  // Space+click pan
  const handleSpacePanDown = useCallback(
    (e: React.MouseEvent) => {
      if (isSpaceHeld && e.button === 0) {
        e.preventDefault();
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        setPanOffsetStart({ x: offsetX, y: offsetY });
      }
    },
    [isSpaceHeld, offsetX, offsetY]
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-[#0a0a0e] select-none"
      style={{ cursor: isPanning ? 'grabbing' : isSpaceHeld ? 'grab' : 'default' }}
      onWheel={handleWheel}
      onMouseDown={(e) => {
        handleSpacePanDown(e);
        handleMouseDown(e);
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Dot Grid Background */}
      <GridBackground offsetX={offsetX} offsetY={offsetY} zoom={zoom} />

      {/* Origin crosshair (subtle reference point) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: offsetX,
          top: offsetY,
          width: 0,
          height: 0,
        }}
      >
        <div className="absolute w-6 h-px bg-zinc-700/40 -translate-x-1/2" />
        <div className="absolute w-px h-6 bg-zinc-700/40 -translate-y-1/2" />
      </div>

      {/* Transformed World Container */}
      <div
        style={{
          transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        {children}
      </div>

      {/* Zoom Indicator */}
      <ZoomIndicator zoom={zoom} onReset={resetView} />
    </div>
  );
}
