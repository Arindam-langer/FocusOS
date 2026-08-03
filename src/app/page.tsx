import React from "react";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="flex-1 p-8 bg-[#09090b]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Overview</span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 mt-1">
            FocusOS
          </h1>
        </div>
      </div>
    </div>
  );
}
