"use client";

import React, { useEffect } from "react";
import { useSpotifyAuth } from "@/store/useSpotifyAuth";
import { SpotifyConnect } from "./SpotifyConnect";
import { SpotifyPlayerControls } from "./SpotifyPlayerControls";
import { SpotifyPlaylists } from "./SpotifyPlaylists";
import { motion, AnimatePresence } from "framer-motion";
import { fadeVariants } from "@/lib/motion";

export function SpotifyWidget() {
  const { isAuthenticated, isLoading, fetchSession } = useSpotifyAuth();

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const viewKey = isLoading ? 'loading' : isAuthenticated ? 'player' : 'connect';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={viewKey}
        variants={fadeVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {isLoading && (
          <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 text-center">
            <p className="text-zinc-500 text-sm">Checking authentication...</p>
          </div>
        )}
        {!isLoading && !isAuthenticated && <SpotifyConnect />}
        {!isLoading && isAuthenticated && (
          <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 space-y-6">
            <SpotifyPlayerControls />
            <SpotifyPlaylists />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
