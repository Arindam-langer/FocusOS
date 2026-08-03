import React from "react";
import { Plus, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="flex-1 p-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Overview</span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">
              Good Morning.
            </h1>
          </div>
          <button className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-4 py-2 rounded-md hover:bg-white transition-colors font-medium text-sm">
            <Plus className="w-4 h-4" />
            <span>New Board</span>
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Recent Boards Section */}
          <section className="col-span-1 md:col-span-2 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">Recent Boards</h2>
              <Link href="/boards" className="text-sm text-zinc-400 hover:text-zinc-100 flex items-center transition-colors">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="aspect-video bg-[#0f0f12] border border-[#27272a] rounded-xl hover:border-zinc-600 transition-colors cursor-pointer group relative overflow-hidden flex flex-col justify-end p-4">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                  <div className="relative z-20">
                    <h3 className="text-zinc-100 font-medium">System Architecture</h3>
                    <p className="text-xs text-zinc-400 mt-1">Updated 2h ago</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Today's Tasks Section */}
          <section className="col-span-1 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">Today</h2>
            </div>
            <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-3">
              {[
                { title: "Define Database Schema", done: true },
                { title: "Implement Auth Flow", done: false },
                { title: "Review PR #42", done: false },
              ].map((task, idx) => (
                <div key={idx} className="flex items-start space-x-3 group">
                  <button className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${task.done ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500' : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900'}`}>
                    {task.done && <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                  </button>
                  <span className={`text-sm ${task.done ? 'text-zinc-500 line-through' : 'text-zinc-300 group-hover:text-zinc-100'} transition-colors`}>{task.title}</span>
                </div>
              ))}
              <button className="text-sm text-zinc-500 hover:text-zinc-300 flex items-center mt-4 transition-colors">
                <Plus className="w-4 h-4 mr-1" /> Add Task
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
