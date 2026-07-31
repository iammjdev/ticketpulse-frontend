'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Ticket, Search, Flame, Calendar, MapPin, ArrowRight, Sparkles } from 'lucide-react';

const MOCK_EVENTS = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    title: 'BLACKPINK World Tour in Bangkok',
    venue: 'Rajamangala National Stadium',
    date: '26-27 SEP 2026',
    price: '฿2,800 - ฿9,800',
    category: 'K-POP',
    badge: 'HIGH TRAFFIC QUEUE',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    bannerGradient: 'from-pink-900 via-purple-900 to-slate-950',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    title: 'Coldplay: Music of the Spheres',
    venue: 'Impact Arena Muang Thong Thani',
    date: '14 NOV 2026',
    price: '฿3,500 - ฿12,500',
    category: 'ROCK / POP',
    badge: 'AVAILABLE NOW',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    bannerGradient: 'from-indigo-900 via-blue-900 to-slate-950',
  },
];

export default function HomeDiscoveryPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEvents = MOCK_EVENTS.filter((evt) =>
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.venue.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4 sm:p-8">
        <div className="max-w-6xl w-full space-y-8">

          {/* Top Header / Branding */}
          <header className="flex items-center justify-between border-b border-slate-800 pb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl shadow-lg shadow-indigo-600/30">
                <Ticket className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                  TicketPulse
                </h1>
                <p className="text-xs text-slate-400">High-Concurrency Concert Ticketing Platform</p>
              </div>
            </div>

            <Link
                href="/my-tickets"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 transition"
            >
              My E-Tickets Pass
            </Link>
          </header>

          {/* Hero Banner Carousel */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-950 border border-slate-800/80 p-8 sm:p-12 shadow-2xl">
            <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
              <Flame className="w-3.5 h-3.5 text-pink-400" />
              <span>FEATURED WORLD TOUR</span>
            </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                BLACKPINK <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">[DEADLINE]</span> WORLD TOUR IN BANGKOK
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Experience the pinnacle of live performance. High-concurrency virtual waiting room protection enabled for fair queueing.
              </p>
              <div className="pt-2">
                <Link
                    href={`/queue/${MOCK_EVENTS[0].id}`}
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-lg shadow-pink-500/25 transition"
                >
                  <span>BOOK TICKETS (ENTER QUEUE)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search concert, artist, venue..."
                  className="w-full bg-slate-950 text-xs text-slate-100 pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-400 font-medium">
              <span>Filter Status:</span>
              <span className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold">All Events</span>
            </div>
          </div>

          {/* Concert Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredEvents.map((evt) => (
                <div
                    key={evt.id}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 space-y-4 transition-all duration-200 hover:shadow-2xl flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${evt.badgeColor}`}>
                    {evt.badge}
                  </span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">{evt.price}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white leading-snug">{evt.title}</h3>
                    <div className="space-y-1.5 text-xs text-slate-400">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{evt.venue}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" />
                        <span>{evt.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-mono">ID: {evt.id.substring(0, 8)}...</span>
                    <Link
                        href={`/queue/${evt.id}`}
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shadow-md shadow-indigo-600/20"
                    >
                      <span>Select Seats</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
            ))}
          </div>

        </div>
      </main>
  );
}