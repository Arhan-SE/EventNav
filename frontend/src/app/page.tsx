'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Compass, 
  Users, 
  BarChart3, 
  Settings, 
  MapPin, 
  Search, 
  QrCode, 
  Bell, 
  Sliders, 
  ChevronRight, 
  ArrowLeft, 
  Calendar, 
  Share2, 
  UserPlus, 
  Sparkles, 
  CornerUpRight, 
  Grid, 
  Smartphone, 
  Sun, 
  Moon, 
  Zap,
  Plus
} from 'lucide-react';
import { EventNavLogo } from '@/components/brand/EventNavLogo';

type Theme = 'light' | 'dark' | 'glow';
type ActiveScreen = 'splash' | 'home' | 'navigation' | 'statistics' | 'friends';

// IOS Native-style Status Bar Mock
const iOSStatusBar = (theme: Theme) => {
  const textColor = theme === 'light' ? 'text-black' : 'text-white';
  const batteryBg = theme === 'light' ? 'bg-black' : 'bg-white';

  return (
    <div className={`w-full flex items-center justify-between px-6 py-2 text-xs font-semibold select-none ${textColor}`}>
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        {/* Cellular Strength Signal */}
        <div className="flex items-end gap-[2px] h-2.5">
          <div className={`w-[2.5px] h-1.5 rounded-sm ${batteryBg}`}></div>
          <div className={`w-[2.5px] h-2 rounded-sm ${batteryBg}`}></div>
          <div className={`w-[2.5px] h-2.5 rounded-sm ${batteryBg}`}></div>
          <div className={`w-[2.5px] h-3 rounded-sm ${batteryBg}`}></div>
        </div>
        {/* Wifi Icon */}
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
          <path d="M12 21a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm0-6a6 6 0 0 1 5.9-5.1 1 1 0 0 1-.2 2A4 4 0 0 0 12 15a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1Zm0-6a10 10 0 0 1 9.9-8.4 1 1 0 0 1-.2 2A8 8 0 0 0 12 9a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
        </svg>
        {/* Battery Container */}
        <div className={`w-5 h-2.5 rounded-[3px] border border-current p-[1px] flex items-center`}>
          <div className={`h-full w-4/5 rounded-[1px] ${batteryBg}`}></div>
        </div>
      </div>
    </div>
  );
};

export default function Page() {
  const [viewMode, setViewMode] = useState<'simulator' | 'comparison'>('simulator');
  const [simulatorTheme, setSimulatorTheme] = useState<Theme>('glow');
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('splash');
  const [friendsTab, setFriendsTab] = useState<'mycode' | 'addfriend'>('mycode');
  const [statsTab, setStatsTab] = useState<'today' | 'week' | 'month'>('today');

  // Sync background theme classes during simulator preview changes
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.remove('theme-light', 'theme-dark', 'theme-glow');
    body.classList.remove('theme-light', 'theme-dark', 'theme-glow');
    
    const active = viewMode === 'simulator' ? simulatorTheme : 'glow';
    root.classList.add(`theme-${active}`);
    body.classList.add(`theme-${active}`);
  }, [simulatorTheme, viewMode]);

  // Visual layout styler
  const getThemeStyles = (theme: Theme) => {
    if (theme === 'glow') {
      return {
        bg: 'bg-[#020205]',
        cardBg: 'bg-[#080514]/70 backdrop-blur-md border border-[#FF00E5]/25 shadow-[0_0_15px_rgba(255,0,229,0.1)]',
        text: 'text-[#FDFDFF]',
        textMuted: 'text-slate-400',
        primary: 'bg-[#FF00E5] text-white shadow-[0_0_12px_rgba(255,0,229,0.5)]',
        primaryBorder: 'border border-[#FF00E5]',
        accent: 'text-[#00F0FF]',
        accentBg: 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/30',
        success: 'text-[#00FF66]',
        successBg: 'bg-[#00FF66]/10 text-[#00FF66]',
        navBar: 'bg-[#030308]/90 backdrop-blur-md border-t border-[#FF00E5]/15',
        navActive: 'text-[#FF00E5]',
        inputBg: 'bg-zinc-900/80 border border-zinc-800 focus:border-[#FF00E5]',
      };
    } else if (theme === 'dark') {
      return {
        bg: 'bg-[#070F19]',
        cardBg: 'bg-[#0D1B2A]/65 backdrop-blur-md border border-slate-800/80 shadow-lg',
        text: 'text-[#F8FAFC]',
        textMuted: 'text-[#94A3B8]',
        primary: 'bg-[#0066FF] text-white shadow-md',
        primaryBorder: 'border border-[#0066FF]',
        accent: 'text-[#60A5FA]',
        accentBg: 'bg-[#60A5FA]/15 text-[#60A5FA] border border-[#60A5FA]/20',
        success: 'text-[#34D399]',
        successBg: 'bg-[#34D399]/10 text-[#34D399]',
        navBar: 'bg-[#0D1B2A]/90 backdrop-blur-md border-t border-slate-800',
        navActive: 'text-[#0066FF]',
        inputBg: 'bg-slate-900/60 border border-slate-800 focus:border-[#0066FF]',
      };
    } else {
      return {
        bg: 'bg-[#F3F4F6]',
        cardBg: 'bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm',
        text: 'text-[#0F172A]',
        textMuted: 'text-[#64748B]',
        primary: 'bg-[#0052FF] text-white shadow-sm',
        primaryBorder: 'border border-[#0052FF]',
        accent: 'text-[#2563EB]',
        accentBg: 'bg-[#2563EB]/10 text-[#2563EB]',
        success: 'text-[#10B981]',
        successBg: 'bg-[#10B981]/10 text-[#10B981]',
        navBar: 'bg-[#FFFFFF]/95 border-t border-[#E5E7EB]',
        navActive: 'text-[#0052FF]',
        inputBg: 'bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#0052FF]',
      };
    }
  };

  // Screen 1: Splash / Onboarding
  const renderSplashScreen = (theme: Theme, onAction?: () => void) => {
    const styles = getThemeStyles(theme);

    return (
      <div className={`w-full h-full flex flex-col items-center justify-between p-6 pb-10 ${styles.bg} ${styles.text}`}>
        {/* Dynamic Vector Lines background in Glow Mode */}
        {theme === 'glow' && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,229,0.08)_0%,transparent_60%)] pointer-events-none" />
        )}

        <div className="w-full flex-1 flex flex-col items-center justify-center mt-6">
          <EventNavLogo size={130} />
          <h2 className="text-xl font-bold mt-6 tracking-wide text-center">Navigate Every Moment.</h2>
          <p className={`text-xs text-center max-w-[260px] mt-2 leading-relaxed ${styles.textMuted}`}>
            Your smart navigation companion for events, places, and people.
          </p>
        </div>

        <div className="w-full flex flex-col gap-3.5 px-4 z-10">
          <button
            onClick={onAction}
            className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-transform hover:scale-[1.02] active:scale-[0.98] ${styles.primary}`}
          >
            Get Started
          </button>
          <button
            onClick={onAction}
            className={`text-xs font-semibold underline hover:text-primary transition-colors ${styles.textMuted}`}
          >
            Skip
          </button>
        </div>
      </div>
    );
  };

  // Screen 2: Home Dashboard
  const renderHomeScreen = (theme: Theme, onAction?: (scr: ActiveScreen) => void) => {
    const styles = getThemeStyles(theme);

    return (
      <div className={`w-full h-full flex flex-col justify-between overflow-hidden ${styles.bg} ${styles.text}`}>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="https://api.dicebear.com/7.x/adventurer/svg?seed=John"
                alt="John"
                className="w-9 h-9 rounded-full border border-primary bg-slate-800"
              />
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight">Hello, John</span>
                <span className={`text-[10px] ${styles.textMuted}`}>Welcome to EventNav</span>
              </div>
            </div>
            <button className={`p-2 rounded-full ${styles.cardBg}`}>
              <Bell className="w-4 h-4" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full">
            <input
              type="text"
              readOnly
              placeholder="Where do you want to go?"
              className={`w-full py-2.5 pl-10 pr-10 rounded-xl text-xs focus:outline-none ${styles.inputBg}`}
            />
            <Search className={`absolute left-3.5 top-3 w-4 h-4 ${styles.textMuted}`} />
            <button className="absolute right-3.5 top-2.5">
              <Sliders className={`w-4 h-4 ${styles.accent}`} />
            </button>
          </div>

          {/* Current Location Perspective Card */}
          <div className={`rounded-2xl p-4 overflow-hidden relative flex flex-col gap-2 ${styles.cardBg}`}>
            <div>
              <span className={`text-[9px] font-extrabold uppercase tracking-wider block ${styles.textMuted}`}>Current Location</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <MapPin className={`w-4.5 h-4.5 ${styles.accent}`} />
                <span className="text-sm font-bold">Event Central, Hall 3</span>
              </div>
            </div>

            {/* Simulated 3D perspective grid layout */}
            <div className="w-full h-20 rounded-xl overflow-hidden relative bg-black/25 border border-white/5 flex items-center justify-center">
              <svg width="100%" height="100%" className="absolute inset-0">
                <defs>
                  <pattern id="home-grid" width="16" height="16" patternUnits="userSpaceOnUse">
                    <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#home-grid)" />
                {/* 3D lines */}
                <path d="M 0 80 L 150 40 L 300 80 M 50 80 L 150 20 L 250 80" stroke="rgba(0, 240, 255, 0.15)" strokeWidth="1" />
              </svg>
              {/* Pulsing Pin */}
              <div className="relative flex items-center justify-center">
                <div className="absolute w-5 h-5 bg-blue-500/30 rounded-full animate-ping" />
                <MapPin className="w-5 h-5 text-blue-500 relative z-10" />
              </div>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="space-y-2.5">
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${styles.textMuted}`}>Quick Actions</span>
            <div className="grid grid-cols-4 gap-2.5">
              {[
                { label: 'Navigate', scr: 'navigation', icon: <Compass className="w-5 h-5" /> },
                { label: 'Find Friends', scr: 'friends', icon: <Users className="w-5 h-5" /> },
                { label: 'Statistics', scr: 'statistics', icon: <BarChart3 className="w-5 h-5" /> },
                { label: 'Scan QR', scr: 'friends', icon: <QrCode className="w-5 h-5" /> }
              ].map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => onAction?.(action.scr as any)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-transform hover:scale-105 ${styles.cardBg}`}
                >
                  <div className={`p-2 rounded-lg mb-1.5 ${styles.accentBg}`}>
                    {action.icon}
                  </div>
                  <span className="text-[9px] font-bold tracking-tight text-center whitespace-nowrap">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Popular Locations */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${styles.textMuted}`}>Popular Locations</span>
              <button className={`text-[9px] font-bold ${styles.accent}`}>See All</button>
            </div>

            <div className="flex flex-col gap-2">
              {[
                { name: 'Main Stage', details: 'Hall 1', distance: '125m' },
                { name: 'Food Court', details: 'Hall 2', distance: '200m' },
                { name: 'Rest Area', details: 'Hall 3', distance: '320m' },
                { name: 'Registration Desk', details: 'Hall 1', distance: '150m' },
              ].map((loc, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    if (onAction) onAction('navigation');
                  }}
                  className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer hover:bg-white/5 transition-colors ${styles.cardBg}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${styles.accentBg}`}>
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{loc.name}</span>
                      <span className={`text-[9px] ${styles.textMuted}`}>{loc.details}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold">{loc.distance}</span>
                    <ChevronRight className={`w-3.5 h-3.5 ${styles.textMuted}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Nav Bar */}
        {renderBottomTabs(theme, 'home', onAction)}
      </div>
    );
  };

  // Screen 3: Navigation Map View
  const renderNavigationScreen = (theme: Theme, onAction?: (scr: ActiveScreen) => void) => {
    const styles = getThemeStyles(theme);

    return (
      <div className={`w-full h-full flex flex-col justify-between overflow-hidden relative ${styles.bg} ${styles.text}`}>
        
        {/* Navigation Map Canvas Panel */}
        <div className="absolute inset-0 w-full h-full z-0">
          <svg width="100%" height="100%" className="absolute inset-0">
            <defs>
              <pattern id="nav-canvas-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="0.5" />
              </pattern>
              {theme === 'glow' && (
                <filter id="neon-glow-trail" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              )}
            </defs>
            <rect width="100%" height="100%" fill="url(#nav-canvas-grid)" />

            {/* Hallway structures */}
            <path
              d="M 50 150 L 300 150 L 300 450 L 150 450"
              stroke={theme === 'glow' ? 'rgba(0, 240, 255, 0.1)' : 'rgba(100, 116, 139, 0.15)'}
              strokeWidth="24"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Glowing route line */}
            <path
              d="M 150 380 L 150 320 L 260 320 L 260 210"
              stroke={theme === 'glow' ? '#FF00E5' : '#0052FF'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={theme === 'glow' ? 'url(#neon-glow-trail)' : undefined}
              fill="none"
            />
            {/* Pulsing indicator ants overlay in Glow Mode */}
            {theme === 'glow' && (
              <path
                d="M 150 380 L 150 320 L 260 320 L 260 210"
                stroke="#00F0FF"
                strokeWidth="3"
                strokeDasharray="8 12"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                style={{ animation: 'marching-ants 1.5s linear infinite' }}
              />
            )}

            {/* Map Nodes */}
            {/* Start Node */}
            <circle cx="150" cy="380" r="14" fill={styles.bg} stroke={theme === 'glow' ? '#FF00E5' : '#0052FF'} strokeWidth="4" />
            <circle cx="150" cy="380" r="6" fill={theme === 'glow' ? '#FF00E5' : '#0052FF'} />
            
            {/* Food Court */}
            <g transform="translate(60, 150)">
              <rect x="-35" y="-12" width="70" height="24" rx="6" fill={theme === 'glow' ? '#080514' : '#FFFFFF'} stroke={theme === 'glow' ? 'rgba(255,0,229,0.2)' : '#E5E7EB'} strokeWidth="1" />
              <text x="0" y="4" fontSize="9" fontWeight="bold" textAnchor="middle" fill="currentColor">Food Court</text>
            </g>

            {/* Rest Area */}
            <g transform="translate(250, 150)">
              <rect x="-35" y="-12" width="70" height="24" rx="6" fill={theme === 'glow' ? '#080514' : '#FFFFFF'} stroke={theme === 'glow' ? 'rgba(255,0,229,0.2)' : '#E5E7EB'} strokeWidth="1" />
              <text x="0" y="4" fontSize="9" fontWeight="bold" textAnchor="middle" fill="currentColor">Rest Area</text>
            </g>

            {/* Main Stage */}
            <g transform="translate(260, 210)">
              <circle cx="0" cy="0" r="12" fill="#00FF66" />
              <MapPin className="w-4 h-4 text-black -translate-x-2 -translate-y-2" />
            </g>
            <text x="260" y="234" fontSize="9" fontWeight="bold" textAnchor="middle" fill="currentColor">Main Stage</text>

            {/* Registration Desk */}
            <g transform="translate(160, 450)">
              <rect x="-45" y="-12" width="90" height="24" rx="6" fill={theme === 'glow' ? '#080514' : '#FFFFFF'} stroke={theme === 'glow' ? 'rgba(255,0,229,0.2)' : '#E5E7EB'} strokeWidth="1" />
              <text x="0" y="4" fontSize="9" fontWeight="bold" textAnchor="middle" fill="currentColor">Registration Desk</text>
            </g>
          </svg>
        </div>

        {/* Top Header Controls overlay */}
        <div className="w-full p-4 space-y-3.5 z-10 relative">
          <div className="flex items-center justify-between">
            <button onClick={() => onAction?.('home')} className={`p-2 rounded-full ${styles.cardBg}`}>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-extrabold text-sm tracking-wide">Navigation</span>
            <button className={`p-2 rounded-full ${styles.cardBg}`}>
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* Step Guidance Banner */}
          <div className={`p-4 rounded-2xl flex items-center gap-4 ${styles.primary || 'bg-[#0052FF] text-white'}`} style={{
            border: theme === 'glow' ? '1px solid #FF00E5' : undefined,
            boxShadow: theme === 'glow' ? '0 0 15px rgba(255, 0, 229, 0.4)' : undefined
          }}>
            <div className="p-3 bg-white/15 rounded-xl">
              <CornerUpRight className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight">120 m</span>
              <span className="text-xs font-semibold opacity-90">Turn right at Main Stage</span>
            </div>
          </div>
        </div>

        {/* Floating map controls */}
        <div className="absolute right-4 top-1/2 -translate-y-12 flex flex-col gap-2.5 z-10">
          <button className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-base shadow-md ${styles.cardBg}`}>+</button>
          <button className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-base shadow-md ${styles.cardBg}`}>-</button>
          <button className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-md ${styles.cardBg}`}>
            <Compass className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Bottom panel */}
        <div className="p-4 z-10 relative space-y-4">
          {/* Info Card */}
          <div className={`p-4 rounded-2xl flex items-center justify-between shadow-xl ${styles.cardBg}`}>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight">5 min <span className={`text-xs font-medium ${styles.textMuted}`}>(350 m)</span></span>
              <span className={`text-[10px] font-semibold mt-0.5 ${styles.textMuted}`}>via Hall 3</span>
            </div>
            <button
              onClick={() => onAction?.('home')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold bg-red-500 hover:bg-red-600 text-white shadow-md transition-transform active:scale-95`}
            >
              End Route
            </button>
          </div>

          {/* Tabs */}
          {renderBottomTabs(theme, 'map', onAction)}
        </div>
      </div>
    );
  };

  // Screen 4: Statistics Dashboard
  const renderStatisticsScreen = (theme: Theme, onAction?: (scr: ActiveScreen) => void) => {
    const styles = getThemeStyles(theme);

    return (
      <div className={`w-full h-full flex flex-col justify-between overflow-hidden ${styles.bg} ${styles.text}`}>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <button onClick={() => onAction?.('home')} className={`p-2 rounded-full ${styles.cardBg}`}>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-extrabold text-sm tracking-wide">Statistics</span>
            <button className={`p-2 rounded-full ${styles.cardBg}`}>
              <Calendar className="w-4 h-4" />
            </button>
          </div>

          {/* Today/Week/Month Toggle */}
          <div className={`p-1 rounded-xl flex gap-1 ${styles.cardBg}`}>
            {['today', 'week', 'month'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatsTab(tab as any)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  statsTab === tab 
                    ? styles.primary 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* People Distribution Donut Card */}
          <div className={`p-5 rounded-2xl space-y-4 ${styles.cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider block">People Distribution</span>
              <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${styles.success}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                Live
              </span>
            </div>

            <div className="flex items-center gap-6">
              {/* Custom SVG Donut Chart */}
              <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                <svg width="100%" height="100%" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  
                  {/* Segment 1: Main Stage (35%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke={theme === 'glow' ? '#FF00E5' : '#0052FF'}
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - 0.35)}
                    transform="rotate(-90 50 50)"
                  />

                  {/* Segment 2: Food Court (28%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#00F0FF"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - 0.28)}
                    transform={`rotate(${360 * 0.35 - 90} 50 50)`}
                  />

                  {/* Segment 3: Hall 3 (20%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#00FF66"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - 0.20)}
                    transform={`rotate(${360 * 0.63 - 90} 50 50)`}
                  />

                  {/* Segment 4: Rest Area (10%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#FFDD00"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - 0.10)}
                    transform={`rotate(${360 * 0.83 - 90} 50 50)`}
                  />
                </svg>

                {/* Total count center text */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-black leading-tight">12,456</span>
                  <span className={`text-[7px] uppercase font-semibold tracking-wider ${styles.textMuted}`}>Total People</span>
                </div>
              </div>

              {/* Legends list */}
              <div className="flex-1 flex flex-col gap-1.5 text-[10px] font-bold">
                {[
                  { name: 'Main Stage', pct: '35%', color: theme === 'glow' ? 'bg-[#FF00E5]' : 'bg-[#0052FF]' },
                  { name: 'Food Court', pct: '28%', color: 'bg-[#00F0FF]' },
                  { name: 'Hall 3', pct: '20%', color: 'bg-[#00FF66]' },
                  { name: 'Rest Area', pct: '10%', color: 'bg-[#FFDD00]' },
                  { name: 'Others', pct: '10%', color: 'bg-slate-500' }
                ].map((leg, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${leg.color}`} />
                      <span className={styles.textMuted}>{leg.name}</span>
                    </div>
                    <span>{leg.pct}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Heat Map Card */}
          <div className={`p-5 rounded-2xl space-y-4 ${styles.cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider block">Heat Map</span>
              <button className={`p-1 rounded-lg ${styles.inputBg}`}>
                <Grid className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Heat Spot Graphic Grid */}
            <div className="w-full h-32 rounded-xl overflow-hidden relative bg-black/40 border border-white/5 flex items-center justify-center">
              <svg width="100%" height="100%" className="absolute inset-0">
                <defs>
                  <pattern id="stats-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="0.5" />
                  </pattern>
                  <radialGradient id="heat1" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heat2" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00FF66" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#00FF66" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#stats-grid)" />
                {/* 3D lines */}
                <path d="M 0 120 L 150 40 L 300 120" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                
                {/* Heat blobs */}
                <circle cx="90" cy="50" r="45" fill="url(#heat1)" />
                <circle cx="180" cy="70" r="35" fill="url(#heat1)" />
                <circle cx="140" cy="30" r="25" fill="url(#heat2)" />
              </svg>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <div className="flex flex-col">
                <span className={`text-[9px] uppercase font-semibold tracking-wider ${styles.textMuted}`}>Peak Time</span>
                <span className="text-xs font-bold">2:00 PM - 4:00 PM</span>
              </div>
              <span className={`text-xs font-extrabold ${styles.success}`}>+18%</span>
            </div>
          </div>
        </div>

        {/* Bottom Nav Bar */}
        {renderBottomTabs(theme, 'stats', onAction)}
      </div>
    );
  };

  // Screen 5: Friends QR & Live Tracking
  const renderFriendsScreen = (theme: Theme, onAction?: (scr: ActiveScreen) => void) => {
    const styles = getThemeStyles(theme);

    return (
      <div className={`w-full h-full flex flex-col justify-between overflow-hidden ${styles.bg} ${styles.text}`}>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <button onClick={() => onAction?.('home')} className={`p-2 rounded-full ${styles.cardBg}`}>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-extrabold text-sm tracking-wide">Friends</span>
            <button className={`p-2 rounded-full ${styles.cardBg}`}>
              <UserPlus className="w-4 h-4" />
            </button>
          </div>

          {/* My Code / Add Friend Segment Toggle */}
          <div className={`p-1 rounded-xl flex gap-1 ${styles.cardBg}`}>
            <button
              onClick={() => setFriendsTab('mycode')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                friendsTab === 'mycode' ? styles.primary : 'text-slate-400 hover:text-white'
              }`}
            >
              My Code
            </button>
            <button
              onClick={() => setFriendsTab('addfriend')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                friendsTab === 'addfriend' ? styles.primary : 'text-slate-400 hover:text-white'
              }`}
            >
              Add Friend
            </button>
          </div>

          {/* QR Code view */}
          {friendsTab === 'mycode' && (
            <div className={`p-5 rounded-2xl flex flex-col items-center gap-4 text-center ${styles.cardBg}`}>
              <div className="text-left w-full">
                <span className="text-xs font-bold uppercase tracking-wider block">My QR Code</span>
                <span className={`text-[9px] ${styles.textMuted}`}>Share this code to add friends</span>
              </div>

              {/* QR Container */}
              <div className="bg-white p-3.5 rounded-2xl shadow-inner relative flex items-center justify-center">
                <QRCodeSVG
                  value="eventnav://add-friend?token=dummy-admin-qr-token-123"
                  size={120}
                  level="H"
                />
                {/* Small overlay brand logo in center of QR */}
                <div className="absolute w-7 h-7 bg-white rounded-lg flex items-center justify-center p-[2px] shadow-md border border-slate-100">
                  <Compass className="w-5 h-5 text-blue-600" />
                </div>
              </div>

              <button
                className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider flex items-center justify-center gap-2 ${styles.primary}`}
                style={{
                  border: theme === 'glow' ? '1px solid #FF00E5' : undefined,
                  boxShadow: theme === 'glow' ? '0 0 10px rgba(255, 0, 229, 0.3)' : undefined
                }}
              >
                <Share2 className="w-4 h-4" />
                <span>Share My Code</span>
              </button>
            </div>
          )}

          {/* Friend List (Sarah Johnson, Mike Davis, Emily Brown) */}
          <div className="space-y-2.5">
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${styles.textMuted}`}>Live Friends</span>
            
            <div className="flex flex-col gap-2">
              {[
                { name: 'Sarah Johnson', location: 'Main Stage', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah' },
                { name: 'Mike Davis', location: 'Food Court', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Mike' },
                { name: 'Emily Brown', location: 'Hall 3', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Emily' },
              ].map((friend, idx) => (
                <div key={idx} className={`flex items-center justify-between p-3 rounded-xl ${styles.cardBg}`}>
                  <div className="flex items-center gap-3">
                    <img src={friend.avatar} alt={friend.name} className="w-9 h-9 rounded-full border border-primary bg-slate-800" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{friend.name}</span>
                      <span className={`text-[9px] ${styles.textMuted}`}>{friend.location}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider ${styles.success}`}>
                      <span className="w-1.2 h-1.2 rounded-full bg-current" />
                      Live
                    </span>
                    <ChevronRight className={`w-4 h-4 ${styles.textMuted}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Friends on Map Carousel Row */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${styles.textMuted}`}>Friends on Map</span>
              <button className={`text-[9px] font-bold ${styles.accent}`}>See All</button>
            </div>

            <div className="flex items-center gap-2">
              {[
                { seed: 'Avatar1' }, { seed: 'Avatar2' }, { seed: 'Avatar3' }, { seed: 'Avatar4' }
              ].map((av, idx) => (
                <div key={idx} className="relative first:ml-0 -ml-2.5">
                  <img
                    src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${av.seed}`}
                    alt="avatar"
                    className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 shadow-md"
                  />
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-slate-900" />
                </div>
              ))}
              <div className={`w-10 h-10 rounded-full border-2 border-slate-900 flex items-center justify-center font-bold text-xs -ml-2.5 shadow-md ${styles.cardBg}`}>
                +3
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Nav Bar */}
        {renderBottomTabs(theme, 'friends', onAction)}
      </div>
    );
  };

  // Render bottom navigation tabs exactly matching Screen designs
  const renderBottomTabs = (theme: Theme, active: string, onAction?: (scr: ActiveScreen) => void) => {
    const styles = getThemeStyles(theme);

    return (
      <footer className={`w-full flex items-center justify-around py-3.5 border-t border-white/5 ${styles.navBar}`}>
        {[
          { id: 'home', label: 'Home', icon: <HomeIcon className="w-5 h-5" /> },
          { id: 'map', label: 'Map', icon: <Compass className="w-5 h-5" /> },
          { id: 'stats', label: 'Statistics', icon: <BarChart3 className="w-5 h-5" /> },
          { id: 'friends', label: 'Friends', icon: <Users className="w-5 h-5" /> },
          { id: 'profile', label: 'Profile', icon: <ProfileIcon className="w-5 h-5" /> }
        ].map((tab) => {
          const isActive = 
            (tab.id === 'home' && active === 'home') ||
            (tab.id === 'map' && active === 'map') ||
            (tab.id === 'stats' && active === 'stats') ||
            (tab.id === 'friends' && active === 'friends');

          return (
            <button
              key={tab.id}
              onClick={() => {
                if (onAction) {
                  if (tab.id === 'home') onAction('home');
                  if (tab.id === 'map') onAction('navigation');
                  if (tab.id === 'stats') onAction('statistics');
                  if (tab.id === 'friends') onAction('friends');
                }
              }}
              className={`flex flex-col items-center gap-1.5 transition-all ${
                isActive ? styles.navActive : 'text-slate-500 hover:text-slate-400'
              }`}
            >
              {tab.icon}
              <span className="text-[9px] font-bold tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </footer>
    );
  };

  // Helper Custom Icons for the Bottom Navigation Bar
  const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );

  const ProfileIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );

  // Render a specific screen based on the state variable
  const renderScreen = (scr: ActiveScreen, theme: Theme) => {
    switch (scr) {
      case 'splash': return renderSplashScreen(theme, () => setActiveScreen('home'));
      case 'home': return renderHomeScreen(theme, (s) => setActiveScreen(s));
      case 'navigation': return renderNavigationScreen(theme, (s) => setActiveScreen(s));
      case 'statistics': return renderStatisticsScreen(theme, (s) => setActiveScreen(s));
      case 'friends': return renderFriendsScreen(theme, (s) => setActiveScreen(s));
    }
  };

  return (
    <div className="w-screen min-h-screen flex flex-col bg-[#05050A] text-white p-4 md:p-6 overflow-y-auto">
      
      {/* Upper Navigation Toggle Mode: Simulator vs Full Grid Comparison */}
      <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 mb-6 border-b border-white/5 pb-4">
        <div className="flex flex-col">
          <h1 className="text-xl font-extrabold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] via-[#FF00E5] to-[#FFDD00]">
            EventNav 1:1 Design Replica
          </h1>
          <p className="text-xs text-slate-500">Comparing pixel-perfect screenshots of all modes & screens</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Main Layout Mode Switcher */}
          <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('simulator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'simulator' ? 'bg-primary text-white shadow-md' : 'text-slate-400'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Simulator</span>
            </button>
            <button
              onClick={() => setViewMode('comparison')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'comparison' ? 'bg-primary text-white shadow-md' : 'text-slate-400'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>Full 15-Screen Grid</span>
            </button>
          </div>

          {/* Simulator Theme Controller */}
          {viewMode === 'simulator' && (
            <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
              {[
                { id: 'light', icon: <Sun className="w-4 h-4" /> },
                { id: 'dark', icon: <Moon className="w-4 h-4" /> },
                { id: 'glow', icon: <Zap className="w-4 h-4" /> }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSimulatorTheme(t.id as Theme)}
                  className={`p-1.5 rounded-lg transition-all ${
                    simulatorTheme === t.id ? 'bg-primary text-white shadow' : 'text-slate-400'
                  }`}
                >
                  {t.icon}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RENDER VIEWMODE 1: INTERACTIVE SIMULATOR FRAME */}
      {viewMode === 'simulator' && (
        <div className="flex-1 flex items-center justify-center py-6">
          <div className="relative w-[375px] h-[780px] rounded-[52px] border-[12px] border-zinc-800 bg-[#030308] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col justify-between">
            {/* iOS Dynamic Island Notch */}
            <div className="absolute top-2 left-1/2 -translate-x-12 w-24 h-6 bg-black rounded-2xl z-50 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 ml-auto mr-3 border border-zinc-800" />
            </div>

            {/* iOS Status Bar */}
            <div className="relative z-50 pt-2 bg-transparent">
              {iOSStatusBar(simulatorTheme)}
            </div>

            {/* Screen Inner view */}
            <div className="flex-1 w-full overflow-hidden relative">
              {renderScreen(activeScreen, simulatorTheme)}
            </div>

            {/* iOS Bottom Home Indicator Swipe Bar */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-14 w-28 h-1 bg-zinc-700/80 rounded-full z-50" />
          </div>
        </div>
      )}

      {/* RENDER VIEWMODE 2: 15-SCREEN GALLERY COMPARISON GRID */}
      {viewMode === 'comparison' && (
        <div className="flex-1 flex flex-col gap-12 max-w-7xl mx-auto py-6">
          {[
            { id: 'light', name: 'LIGHT MODE', desc: 'Clean, professional and easy on the eyes. Built for clarity and focus.' },
            { id: 'dark', name: 'DARK MODE', desc: 'Easy on the eyes in low light. Sleek, modern and immersive.' },
            { id: 'glow', name: 'GLOW UP FESTIVAL MODE', desc: 'Turn up the vibe. Everything glows. Built for night experiences and maximum energy.' }
          ].map((modeData) => (
            <div key={modeData.id} className="space-y-4">
              <div className="border-l-4 border-primary pl-3">
                <h2 className="text-lg font-black tracking-wider uppercase">{modeData.name}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{modeData.desc}</p>
              </div>

              {/* Side-by-Side 5 Screens for this Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {[
                  { id: 'splash', name: 'Splash Screen' },
                  { id: 'home', name: 'Home Dashboard' },
                  { id: 'navigation', name: 'Navigation map' },
                  { id: 'statistics', name: 'Statistics Panel' },
                  { id: 'friends', name: 'Friends Radar' }
                ].map((scr) => (
                  <div key={scr.id} className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">
                      {scr.name}
                    </span>
                    <div className="w-full aspect-[9/19] max-w-[260px] mx-auto rounded-[32px] border-[6px] border-zinc-800 bg-[#030308] shadow-lg overflow-hidden flex flex-col justify-between relative">
                      {/* iOS status bar */}
                      <div className="relative z-50 pt-1.5">
                        {iOSStatusBar(modeData.id as Theme)}
                      </div>
                      
                      {/* Screen View */}
                      <div className="flex-1 w-full overflow-hidden relative">
                        {renderScreen(scr.id as ActiveScreen, modeData.id as Theme)}
                      </div>

                      {/* Home Indicator */}
                      <div className="absolute bottom-1 left-1/2 -translate-x-8 w-16 h-[3px] bg-zinc-700/60 rounded-full z-50" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Marching Ants Keyframe Styles for Glow Mode map routing animation */}
      <style jsx global>{`
        @keyframes marching-ants {
          0% {
            stroke-dashoffset: 20;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
