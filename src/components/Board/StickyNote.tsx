'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useBoardStore, StickyNoteContent } from '@/store/useBoardStore';

interface StickyNoteProps {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: StickyNoteContent;
  zIndex: number;
  isSelected: boolean;
}

const STICKY_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  yellow: { bg: '#fef9c3', border: '#fde047', text: '#713f12' },
  green:  { bg: '#dcfce7', border: '#86efac', text: '#14532d' },
  blue:   { bg: '#dbeafe', border: '#93c5fd', text: '#1e3a5f' },
  pink:   { bg: '#fce7f3', border: '#f9a8d4', text: '#831843' },
  orange: { bg: '#ffedd5', border: '#fdba74', text: '#7c2d12' },
  purple: { bg: '#f3e8ff', border: '#d8b4fe', text: '#581c87' },
};

export function StickyNote({ id, x, y, width, height, content, zIndex, isSelected }: StickyNoteProps) {
  const { updateObject, selectObject, bringToFront, deleteObject } = useBoardStore();
  const noteRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [objStart, setObjStart] = useState({ x: 0, y: 0 });
  const [isEditing, setIsEditing] = useState(false);

  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0 });
  const [sizeStart, setSizeStart] = useState({ w: 0, h: 0 });

  const colorKey = content.color || 'yellow';
  const colors = STICKY_COLORS[colorKey] || STICKY_COLORS.yellow;

  // -- Drag Handling --
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isEditing) return;
      e.stopPropagation();
      e.preventDefault();

      selectObject(id);
      bringToFront(id);
      setIsDragging(true);

      const zoom = useBoardStore.getState().zoom;
      setDragStart({ x: e.clientX, y: e.clientY });
      setObjStart({ x, y });
    },
    [id, x, y, isEditing, selectObject, bringToFront]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const zoom = useBoardStore.getState().zoom;
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;
      updateObject(id, { x: objStart.x + dx, y: objStart.y + dy });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, objStart, id, updateObject]);

  // -- Resize Handling --
  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isEditing) return;
      e.stopPropagation();
      e.preventDefault();

      selectObject(id);
      bringToFront(id);
      setIsResizing(true);

      setResizeStart({ x: e.clientX, y: e.clientY });
      setSizeStart({ w: width, h: height });
    },
    [id, width, height, isEditing, selectObject, bringToFront]
  );

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const zoom = useBoardStore.getState().zoom;
      const dx = (e.clientX - resizeStart.x) / zoom;
      const dy = (e.clientY - resizeStart.y) / zoom;
      
      const newWidth = Math.max(150, sizeStart.w + dx);
      const newHeight = Math.max(100, sizeStart.h + dy);
      
      updateObject(id, { width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeStart, sizeStart, id, updateObject]);

  // -- Text Editing --
  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    selectObject(id);
    bringToFront(id);

    setTimeout(() => {
      if (textRef.current) {
        if (!content.text) {
          textRef.current.innerText = ''; // Clear placeholder
        }
        textRef.current.focus();
        // Place cursor at end
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(textRef.current);
        range.collapse(false);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }, 0);
  }, [id, selectObject, bringToFront, content.text]);

  // Sync text manually when not editing to prevent cursor jumping backwards on typing
  useEffect(() => {
    if (textRef.current && !isEditing) {
      textRef.current.innerText = content.text || 'Double-click to edit...';
    }
  }, [content.text, isEditing]);

  const handleBlur = useCallback(() => {
    setIsEditing(false);
  }, []);

  const handleInput = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const text = e.currentTarget.innerText;
    updateObject(id, {
      content: { ...content, text },
    });
  }, [id, content, updateObject]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsEditing(false);
      textRef.current?.blur();
    }
    e.stopPropagation();
  }, []);

  // Paste handler: strip HTML, keep plain text only
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  }, []);

  // -- Color Picker --
  const handleColorChange = useCallback(
    (newColor: string) => {
      updateObject(id, { content: { ...content, color: newColor } });
    },
    [id, content, updateObject]
  );

  return (
    <div
      ref={noteRef}
      className="absolute group"
      style={{
        left: x,
        top: y,
        width,
        height,
        zIndex,
        cursor: isDragging ? 'grabbing' : isEditing ? 'text' : 'grab',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      {/* Note Body */}
      <div
        className="w-full h-full rounded-lg shadow-lg flex flex-col overflow-hidden transition-shadow"
        style={{
          backgroundColor: colors.bg,
          borderWidth: isSelected ? 2 : 1,
          borderStyle: 'solid',
          borderColor: isSelected ? colors.border : 'transparent',
          boxShadow: isDragging
            ? '0 8px 32px rgba(0,0,0,0.3)'
            : '0 2px 8px rgba(0,0,0,0.15)',
        }}
      >
        {/* Drag Handle Bar */}
        <div
          className="h-6 flex items-center justify-between px-2 shrink-0"
          style={{ backgroundColor: colors.border + '40' }}
        >
          <div className="flex space-x-1">
            {Object.keys(STICKY_COLORS).map((c) => (
              <button
                key={c}
                onClick={(e) => {
                  e.stopPropagation();
                  handleColorChange(c);
                }}
                className="w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:scale-125"
                style={{ backgroundColor: STICKY_COLORS[c].border }}
                title={c}
              />
            ))}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteObject(id);
            }}
            className="text-xs opacity-0 group-hover:opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
            style={{ color: colors.text }}
            title="Delete note"
          >
            x
          </button>
        </div>

        {/* Text Content */}
        <div
          ref={textRef}
          contentEditable={isEditing}
          suppressContentEditableWarning
          onBlur={handleBlur}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          className="flex-1 p-3 text-sm leading-relaxed outline-none overflow-y-auto whitespace-pre-wrap"
          style={{ color: colors.text }}
        />

        {/* Resize Handle */}
        {!isEditing && isSelected && (
          <div
            onMouseDown={handleResizeMouseDown}
            className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize opacity-50 hover:opacity-100 transition-opacity"
            style={{
              background: `linear-gradient(135deg, transparent 50%, ${colors.text}40 50%)`,
              borderBottomRightRadius: '0.5rem',
            }}
          />
        )}
      </div>
    </div>
  );
}

export { STICKY_COLORS };
