'use client';
import { useEffect, useRef, useState } from 'react';
import { Excalidraw, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';

export default function ExcalidrawWrapper() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);
  const [excalidrawAPI, setExcalidrawAPI] = useState<{
    getSceneElements: () => unknown[];
    getAppState: () => Record<string, unknown>;
    getFiles: () => Record<string, unknown>;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('excalidraw-autosave');
      if (saved) {
        setInitialData(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to restore Excalidraw data', e);
    }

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
      {ready && (
        <>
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
          <button
            onClick={handleSavePng}
            className="absolute bottom-6 right-6 z-50 bg-amber-500 hover:bg-amber-400 text-zinc-950 px-4 py-2 rounded-md font-semibold text-sm transition-colors shadow-lg cursor-pointer"
          >
            Save as PNG
          </button>
        </>
      )}
    </div>
  );
}
