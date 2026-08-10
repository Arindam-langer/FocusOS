'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useBoardStore, StickyNoteContent } from '@/store/useBoardStore';
import { StickyNote } from '@/components/Board/StickyNote';
import { StickyNoteIcon, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/components/Core/ConfirmModal';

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
      className="absolute bottom-6 left-6 z-20 px-3 py-1.5 bg-[#18181b]/80 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors cursor-pointer backdrop-blur-sm shadow-sm"
      title="Click to reset view"
    >
      {Math.round(zoom * 100)}%
    </button>
  );
}

// Floating toolbar for adding objects
function CanvasToolbar({ onAddStickyNote, onClearCanvas }: { onAddStickyNote: () => void; onClearCanvas: () => void }) {
  return (
    <div
      className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-1 bg-[#18181b]/90 border border-zinc-800 rounded-lg px-2 py-1.5 backdrop-blur-sm"
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onAddStickyNote();
        }}
        className="flex items-center space-x-2 px-3 py-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 transition-colors text-sm cursor-pointer"
        title="Add Sticky Note"
      >
        <StickyNoteIcon className="w-4 h-4" />
        <span className="text-xs font-medium">Note</span>
      </button>
      <div className="w-px h-5 bg-zinc-800 mx-1" />
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClearCanvas();
        }}
        className="flex items-center space-x-2 px-3 py-1.5 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-rose-400/10 transition-colors text-sm cursor-pointer"
        title="Clear Canvas"
      >
        <Trash2 className="w-4 h-4" />
        <span className="text-xs font-medium">Clear</span>
      </button>
    </div>
  );
}

export function Canvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    offsetX, offsetY, zoom,
    setOffset, setZoom, resetView,
    objects, selectedObjectId, selectObject,
    addObject, clearObjects,
  } = useBoardStore();

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOffsetStart, setPanOffsetStart] = useState({ x: 0, y: 0 });
  const spawnOffset = useRef(0);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  // -- Add Sticky Note at viewport center --
  const handleAddStickyNote = useCallback(() => {
    console.log("Add sticky note clicked");
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerScreenX = rect.width / 2;
    const centerScreenY = rect.height / 2;

    // Convert screen center to world coordinates
    const worldX = (centerScreenX - offsetX) / zoom;
    const worldY = (centerScreenY - offsetY) / zoom;

    const offsetSteps = spawnOffset.current % 5;
    const additionalOffset = offsetSteps * 24; // 24px step matches grid size

    addObject({
      type: 'sticky_note',
      x: worldX - 140 + additionalOffset,
      y: worldY - 75 + additionalOffset,
      width: 280,
      height: 150,
      content: { text: '', color: 'yellow' },
    });

    spawnOffset.current += 1;
  }, [offsetX, offsetY, zoom, addObject]);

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

  // -- Pan via middle-click or left-click on empty canvas --
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Middle mouse button (1) or left button on the container itself
      if (e.button === 1 || (e.button === 0 && (e.target === containerRef.current || (e.target as HTMLElement).dataset.canvasBg === 'true'))) {
        e.preventDefault();
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        setPanOffsetStart({ x: offsetX, y: offsetY });
        selectObject(null);
        spawnOffset.current = 0; // Reset consecutive spawn offset when user pans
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
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
        e.preventDefault();
        setIsSpaceHeld(true);
      }
      // Delete selected object
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjectId) {
        const target = e.target as HTMLElement;
        if (target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
        const { deleteObject } = useBoardStore.getState();
        deleteObject(selectedObjectId);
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
  }, [isSpaceHeld, selectedObjectId]);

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

  // Render board objects
  const renderObjects = () => {
    return objects.map((obj) => {
      if (obj.type === 'sticky_note') {
        return (
          <StickyNote
            key={obj.id}
            id={obj.id}
            x={obj.x}
            y={obj.y}
            width={obj.width}
            height={obj.height}
            content={obj.content as StickyNoteContent}
            zIndex={obj.zIndex}
            isSelected={selectedObjectId === obj.id}
          />
        );
      }
      return null;
    });
  };

  return (
    <>
      <ConfirmModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={() => {
          clearObjects();
          spawnOffset.current = 0;
        }}
        title="Clear Canvas"
        message="Are you sure you want to delete all notes on this canvas? This action cannot be undone."
        confirmText="Clear All"
      />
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

      {/* Origin crosshair */}
      <div
        className="absolute pointer-events-none"
        style={{ left: offsetX, top: offsetY, width: 0, height: 0 }}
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
        {renderObjects()}
      </div>

      {/* Floating Toolbar */}
      <CanvasToolbar onAddStickyNote={handleAddStickyNote} onClearCanvas={() => setIsClearModalOpen(true)} />

      {/* Zoom Indicator */}
      <ZoomIndicator zoom={zoom} onReset={resetView} />
    </div>
    </>
  );
}
