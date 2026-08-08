'use client';

import React from 'react';
import { Canvas } from '@/components/Board/Canvas';

export default function BoardPage() {
  return (
    <div className="flex-1 h-full relative">
      <Canvas />
    </div>
  );
}
