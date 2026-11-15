'use client';
import { useEffect, useRef, useState } from 'react';
import { Excalidraw, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeVariants, snappySpring } from '@/lib/motion';

export default function ExcalidrawWrapper() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [initialData] = useState<Record<string, unknown> | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('excalidraw-autosave');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('Failed to restore Excalidraw data', e);
      return null;
    }
  });
  const [excalidrawAPI, setExcalidrawAPI] = useState<{
    getSceneElements: () => unknown[];
    getAppState: () => Record<string, unknown>;
    getFiles: () => Record<string, unknown>;
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const check = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0 && height < 10000) setReady(true);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleSavePng = async () => {
    if (!excalidrawAPI) return;
    
    const elements = excalidrawAPI.getSceneElements();
    if (!elements || !elements.length) return;

    try {
      const blob = await exportToBlob({
        elements,
        appState: excalidrawAPI.getAppState(),
        files: excalidrawAPI.getFiles(),
        mimeType: 'image/png',
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mind-dump.png';
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export PNG:', error);
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ height: 'calc(100vh - 90px)', width: '100%', position: 'relative' }}
    >
      <AnimatePresence>
        {ready && (
          <motion.div
            key="excalidraw"
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{ position: 'absolute', inset: 0 }}
          >
            <Excalidraw 
              theme="dark" 
              initialData={initialData}
              onChange={(elements, appState, files) => {
                try {
                  localStorage.setItem('excalidraw-autosave', JSON.stringify({ elements, files }));
                } catch (e) {
                  console.error('Failed to auto-save Excalidraw data', e);
                }
              }}
              excalidrawAPI={(api: unknown) => setExcalidrawAPI(api as {
                getSceneElements: () => unknown[];
                getAppState: () => Record<string, unknown>;
                getFiles: () => Record<string, unknown>;
              })} 
            />
            <motion.button
              onClick={handleSavePng}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={snappySpring}
              className="absolute bottom-6 right-6 z-50 bg-amber-500 hover:bg-amber-400 text-zinc-950 px-4 py-2 rounded-md font-semibold text-sm shadow-lg cursor-pointer"
            >
              Save as PNG
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
