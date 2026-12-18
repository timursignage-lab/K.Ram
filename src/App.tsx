import React, { useState } from 'react';
import {
  BellRing,
  BookOpen,
  CalendarDays,
  Clock,
  Settings,
  Store,
  WifiOff,
  X,
} from 'lucide-react';
import { AlarmOverlayModal } from './components/AlarmOverlayModal';
import { EventView } from './components/EventView';
import { HadisView } from './components/HadisView';
import { HariIniView } from './components/HariIniView';
import { JadwalView } from './components/JadwalView';
import { PengaturanView } from './components/PengaturanView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useRamadanStore } from './hooks/useRamadanStore';
import { TabId } from './types';
import { stopAlarmSound } from './utils/alarmAudio';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('hari-ini');
  const isOnline = useOnlineStatus();

  const {
    settings,
    city,
    now,
    cityDateParts,
    todayTimes,
    tomorrowTimes,
    ramadanProgress,
    selectedHadisDay,
    setSelectedHadisDay,
    isPlayingTestAlarm,
    activeAlarmBanner,
    activeAlarmEvent,
    dismissAlarmBanner,
    dismissAlarmEvent,
    toggleAlarm,
    toggleTestAlarm,
    triggerBerbukaPreview,
    updateSettings,
    resetSettings,
    requestNotificationPermission,
    detectGpsLocation,
    claimedVouchers,
    claimVoucher,
    bookmarkedStages,
    toggleBookmarkStage,
    todayIbadah,
    toggleIbadah,
    tasbihState,
    incrementTasbih,
    resetTasbih,
    setTasbihTarget,
    quizAnswers,
    submitQuizAnswer,
  } = useRamadanStore();

  const navItems: {
    id: TabId;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'hari-ini', label: 'Hari Ini', mobileLabel: 'Hari Ini', icon: Clock },
    { id: 'event', label: 'Event', mobileLabel: 'Event', icon: Store },
    { id: 'jadwal', label: 'Jadwal', mobileLabel: 'Jadwal', icon: CalendarDays },
    { id: 'hadis', label: 'Hadis', mobileLabel: 'Hadis', icon: BookOpen },
    { id: 'pengaturan', label: 'Pengaturan', mobileLabel: 'Atur', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-900 flex flex-col">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('hari-ini')}
            className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-950 truncate min-w-0 cursor-pointer text-left"
          >
            Kampung Ramadhan 2027 Japrax
          </button>

          {/* Zone 2: Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Menu utama">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[44px] px-1 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#065F46] underline underline-offset-8 decoration-2'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton compact />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-12">
        {activeTab === 'hari-ini' && (
          <HariIniView
            city={city}
            now={now}
            todayTimes={todayTimes}
            tomorrowTimes={tomorrowTimes}
            settings={settings}
            ramadanLabel={ramadanProgress.label}
            selectedHadisDay={selectedHadisDay}
            isPlayingTestAlarm={isPlayingTestAlarm}
            todayIbadah={todayIbadah}
            quizAnswers={quizAnswers}
            onSelectHadisDay={setSelectedHadisDay}
            onToggleAlarm={toggleAlarm}
            onToggleTestAlarm={toggleTestAlarm}
            onTriggerBerbukaPreview={triggerBerbukaPreview}
            onToggleIbadah={toggleIbadah}
            onSubmitQuizAnswer={submitQuizAnswer}
            onOpenEvent={() => setActiveTab('event')}
            onOpenSettings={() => setActiveTab('pengaturan')}
            onOpenHadisList={() => setActiveTab('hadis')}
          />
        )}

        {activeTab === 'event' && (
          <EventView
            settings={settings}
            claimedVouchers={claimedVouchers}
            bookmarkedStages={bookmarkedStages}
            onClaimVoucher={claimVoucher}
            onToggleBookmarkStage={toggleBookmarkStage}
          />
        )}

        {activeTab === 'jadwal' && (
          <JadwalView
            city={city}
            settings={settings}
            todayDateKey={cityDateParts.dateKey}
            onOpenSettings={() => setActiveTab('pengaturan')}
          />
        )}

        {activeTab === 'hadis' && (
          <HadisView
            city={city}
            selectedDay={selectedHadisDay}
            tasbihCount={tasbihState.count}
            tasbihTarget={tasbihState.target}
            onSelectDay={(day) => {
              setSelectedHadisDay(day);
              setActiveTab('hari-ini');
            }}
            onIncrementTasbih={incrementTasbih}
            onResetTasbih={resetTasbih}
            onChangeTasbihTarget={setTasbihTarget}
            onOpenEventZakat={() => setActiveTab('event')}
          />
        )}

        {activeTab === 'pengaturan' && (
          <PengaturanView
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetSettings={resetSettings}
            onRequestNotification={requestNotificationPermission}
            onDetectGps={detectGpsLocation}
          />
        )}
      </main>

      {/* Alarm & Berbuka Sponsor Overlay */}
      {activeAlarmEvent && (
        <AlarmOverlayModal
          alarm={activeAlarmEvent}
          city={city}
          onDismiss={dismissAlarmEvent}
        />
      )}

      {/* Active Alarm Banner (fallback if overlay dismissed or other notice) */}
      {activeAlarmBanner && !activeAlarmEvent && (
        <div
          role="alert"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 rounded-2xl bg-[#065F46] text-white px-4 py-3 shadow-xl border border-emerald-700 flex items-center gap-3 max-w-sm"
        >
          <BellRing className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-emerald-200 font-medium">Pengingat Waktu</p>
            <p className="text-sm font-bold truncate">{activeAlarmBanner}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAlarmSound();
              dismissAlarmBanner();
            }}
            aria-label="Tutup pengingat"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-6 left-4 z-40 inline-flex items-center gap-2 rounded-xl bg-amber-800 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Mode Offline</span>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (< md): 64px */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#065F46] font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
