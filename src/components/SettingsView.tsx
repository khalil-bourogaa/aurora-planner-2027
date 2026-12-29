import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  LogOut,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
  User,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { AuroraTheme } from '../types';

export const SettingsView: React.FC = () => {
  const {
    currentUser,
    signOut,
    state,
    updateSettings,
    clearAllData,
    loadSampleData,
    importStateJSON,
    setGuideOpen,
    startTour,
    syncStatus,
    setInstallModalOpen,
  } = usePlanner();
  const [statusMsg, setStatusMsg] = useState('');

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurora-planner-2027-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup exported.');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importStateJSON(String(reader.result || ''));
      setStatusMsg(ok ? 'Backup restored!' : 'Invalid JSON file.');
      setTimeout(() => setStatusMsg(''), 3000);
    };
    reader.readAsText(file);
  };

  const themes: { id: AuroraTheme; label: string; swatch: string }[] = [
    {
      id: 'emerald',
      label: 'Emerald Borealis',
      swatch: 'linear-gradient(135deg, #24f586, #28a69e)',
    },
    {
      id: 'arctic',
      label: 'Arctic Cyan',
      swatch: 'linear-gradient(135deg, #2ee8f0, #3b82f6)',
    },
    {
      id: 'violet',
      label: 'Nordic Violet',
      swatch: 'linear-gradient(135deg, #52eeb4, #a46cff)',
    },
  ];

  return (
    <div
      className="fade-in-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        maxWidth: 760,
        width: '100%',
        paddingBottom: 28,
      }}
    >
      <h1 className="view-h1">Settings</h1>

      {/* Account & Guide Card */}
      <div
        className="glass-card-deep"
        style={{
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(86, 240, 190, 0.2)',
              border: '1px solid rgba(94, 244, 196, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--mint-bright)',
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <User size={18} />}
          </div>
          <div>
            <div style={{ fontSize: 15.5, fontWeight: 600 }}>
              {currentUser?.name ?? state.settings.name}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              {currentUser?.isDemo
                ? 'Demo preview · Sample data (not saved)'
                : `${currentUser?.email ?? ''} · Cloud Sync (${syncStatus === 'synced' ? 'Connected' : syncStatus === 'syncing' ? 'Syncing…' : 'Offline cache'})`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setInstallModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 11,
              background: 'rgba(66, 196, 255, 0.14)',
              border: '1px solid rgba(102, 212, 255, 0.32)',
              color: '#bdf0ff',
              fontSize: 13,
            }}
          >
            <Smartphone size={14} />
            <span>Install Phone & PC App</span>
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 11,
              background: 'rgba(255,255,255,0.08)',
              fontSize: 13,
            }}
          >
            <BookOpen size={14} color="#56f0be" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={startTour}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 11,
              background: 'rgba(255,255,255,0.08)',
              fontSize: 13,
            }}
          >
            <Compass size={14} color="#56f0be" />
            <span>Quick tour</span>
          </button>

          <button
            type="button"
            onClick={signOut}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 11,
              background: 'rgba(248, 113, 113, 0.14)',
              border: '1px solid rgba(248, 113, 113, 0.3)',
              color: '#fca5a5',
              fontSize: 13,
            }}
          >
            <LogOut size={14} />
            <span>{currentUser?.isDemo ? 'Exit demo' : 'Sign out'}</span>
          </button>
        </div>
      </div>

      {/* Preferences & Data Card */}
      <div
        className="glass-card-deep"
        style={{
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Profile Name */}
        <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Your name
          </span>
          <input
            type="text"
            value={state.settings.name}
            onChange={(e) => updateSettings({ name: e.target.value })}
            style={{
              padding: '11px 14px',
              borderRadius: 12,
              background: 'rgba(8, 14, 18, 0.56)',
              border: '1px solid rgba(255,255,255,0.1)',
              fontSize: 15,
              outline: 'none',
              maxWidth: 320,
            }}
          />
        </label>

        {/* Daily Water Goal */}
        <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Daily water goal (oz)
          </span>
          <input
            type="number"
            min={16}
            max={256}
            value={state.settings.waterGoalOz}
            onChange={(e) =>
              updateSettings({
                waterGoalOz: Math.max(16, parseInt(e.target.value, 10) || 64),
              })
            }
            style={{
              padding: '11px 14px',
              borderRadius: 12,
              background: 'rgba(8, 14, 18, 0.56)',
              border: '1px solid rgba(255,255,255,0.1)',
              fontSize: 15,
              outline: 'none',
              maxWidth: 160,
            }}
          />
        </label>

        {/* Aurora Palette */}
        <div>
          <div
            style={{
              fontSize: 13,
              color: 'var(--text-secondary)',
              marginBottom: 10,
            }}
          >
            Aurora sky palette
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {themes.map((t) => {
              const active = state.settings.auroraTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSettings({ auroraTheme: t.id })}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 14,
                    background: active
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(255,255,255,0.04)',
                    border: active
                      ? '1px solid rgba(94, 244, 196, 0.55)'
                      : '1px solid rgba(255,255,255,0.08)',
                    fontSize: 13.5,
                  }}
                >
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: t.swatch,
                    }}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Backup, Sample Data, & Clear Data */}
        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: 18,
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={handleExport}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 15px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.08)',
              fontSize: 13.5,
            }}
          >
            <Download size={15} />
            <span>Export JSON</span>
          </button>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 15px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.08)',
              fontSize: 13.5,
              cursor: 'pointer',
            }}
          >
            <Upload size={15} />
            <span>Import JSON</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              style={{ display: 'none' }}
            />
          </label>

          <button
            type="button"
            onClick={() => {
              loadSampleData();
              setStatusMsg('Sample showcase data loaded.');
              setTimeout(() => setStatusMsg(''), 2500);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 15px',
              borderRadius: 12,
              background: 'rgba(86, 240, 190, 0.12)',
              border: '1px solid rgba(94, 244, 196, 0.3)',
              color: 'var(--mint-bright)',
              fontSize: 13.5,
            }}
          >
            <Sparkles size={15} />
            <span>Load sample data</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearAllData();
              setStatusMsg('Cleared! Everything is back to a clean slate.');
              setTimeout(() => setStatusMsg(''), 2500);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 15px',
              borderRadius: 12,
              background: 'rgba(248, 113, 113, 0.14)',
              border: '1px solid rgba(248, 113, 113, 0.3)',
              color: '#fca5a5',
              fontSize: 13.5,
              marginLeft: 'auto',
            }}
          >
            <RotateCcw size={15} />
            <span>Clear all data</span>
          </button>
        </div>

        {statusMsg && (
          <div style={{ fontSize: 13, color: 'var(--mint-bright)' }}>
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  );
};
