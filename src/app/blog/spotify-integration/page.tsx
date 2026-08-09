import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function SpotifyIntegrationBlog() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-300 py-16 px-6 sm:px-12 font-sans selection:bg-green-500/30">
      <article className="max-w-3xl mx-auto space-y-8">
        <Link 
          href="/music" 
          className="inline-flex items-center space-x-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Music Player</span>
        </Link>

        <header className="space-y-4 pt-4">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-100">
            Why FocusOS Doesn&apos;t Have a &quot;Connect Spotify&quot; Button
          </h1>
          <p className="text-zinc-400 text-lg">
            A short story about APIs, paywalls, and why we built our own custom music widget instead.
          </p>
        </header>

        <div className="prose prose-invert prose-zinc max-w-none text-zinc-300 leading-relaxed space-y-6">
          <p>
            When I first started building the audio module for FocusOS, I had a very clear vision. I wanted a beautifully integrated, deeply aesthetic music player. I wanted you to click a simple &quot;Connect Spotify&quot; button, log in securely, and instantly see all your personal focus playlists directly inside your dashboard. 
          </p>
          <p>
            I wanted our pomodoro timers to automatically pause your music when a break started. I wanted a frictionless, native experience. 
          </p>
          <p>
            <strong>And I built exactly that.</strong> We had a fully functioning custom API integration using the Spotify Web Playback SDK. It was beautiful. 
          </p>
          <p>
            But then, I ran into the brick wall of Spotify&apos;s developer policies.
          </p>

          <h2 className="text-2xl font-semibold text-zinc-100 mt-8 mb-4">The Frustrations of Modern APIs</h2>
          <p>
            Here is the reality of trying to build a music integration today:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong className="text-zinc-200">The 5-User Limit:</strong> Spotify places all new third-party apps in &quot;Development Mode&quot;. In this mode, the app is strictly locked to a maximum of 5 users, and I have to manually type their email addresses into a developer dashboard. To remove this limit and let the public use it, you have to apply for an &quot;Extended Quota&quot;&mdash;a strict corporate review process that is incredibly difficult for indie apps to pass.
            </li>
            <li>
              <strong className="text-zinc-200">The Premium Paywall:</strong> Even if we magically got approved, the Spotify API requires that every single user interacting with a custom player has an active Spotify Premium subscription. If you have a free account, the custom buttons simply throw an error. 
            </li>
          </ul>

          <h2 className="text-2xl font-semibold text-zinc-100 mt-8 mb-4">The Compromise</h2>
          <p>
            I genuinely wanted you to have your own accounts and your own music playing seamlessly. I&apos;m sorry that Spotify&apos;s ecosystem makes that nearly impossible for small, independent productivity apps right now.
          </p>
          <p>
            But I couldn&apos;t just leave you without music. Focus requires a soundtrack.
          </p>
          <p>
            So, I pivoted. I ripped out the complex API and built the <strong>Music Embed Widget</strong> you see today. It&apos;s a bit more manual&mdash;you have to paste the URL of your playlist instead of clicking it from a list&mdash;but it has massive benefits:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>It works for everyone.</strong> No 5-user limits. No manual approvals.</li>
            <li><strong>YouTube Integration.</strong> Because we went the embed route, I was able to build a seamless YouTube toggle. Now you have access to 100% free, 24/7 Lofi streams right in your dashboard without paying for a premium subscription anywhere.</li>
          </ul>

          <p className="mt-8 pt-6 border-t border-zinc-800/60">
            It&apos;s not the &quot;perfect&quot; integration I originally dreamed of, but I hope this YouTube and Spotify component helps you get into a flow state. Thank you for using FocusOS!
          </p>
        </div>
      </article>
    </div>
  );
}
