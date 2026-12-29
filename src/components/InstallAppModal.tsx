import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Laptop,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

const LIVE_URL = 'https://khalil-bourogaa.github.io/aurora-planner-2027/';
const RELEASES_URL = 'https://github.com/khalil-bourogaa/aurora-planner-2027/releases/latest';
const WIN_PORTABLE_URL = `${RELEASES_URL}/download/Aurora-2027-Windows-Portable.exe`;
const WIN_SETUP_URL = `${RELEASES_URL}/download/Aurora-2027-Windows-Setup.exe`;
const ANDROID_APK_URL = `${RELEASES_URL}/download/Aurora-2027-Android.apk`;

export const InstallAppModal: React.FC = () => {
  const {
    installModalOpen,
    setInstallModalOpen,
    canInstallPWA,
    isStandaloneApp,
    triggerPWAInstall,
    syncStatus,
    currentUser,
  } = usePlanner();

  const [deviceTab, setDeviceTab] = useState<'android' | 'pc' | 'iphone'>('android');
  const [copied, setCopied] = useState(false);

  if (!installModalOpen) return null;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=168x168&bgcolor=0b141a&color=75ffd2&qzone=2&data=${encodeURIComponent(LIVE_URL)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(LIVE_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div
      onClick={() => setInstallModalOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(5, 10, 14, 0.76)',
        backdropFilter: 'blur(14px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="glass-card-deep fade-in-view"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 610,
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '24px 24px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--mint-bright)',
                marginBottom: 4,
              }}
            >
              <Cloud size={14} />
              <span>
                {currentUser && !currentUser.isDemo
                  ? syncStatus === 'synced'
                    ? 'Cloud Sync Active · APK, EXE & Web Connected'
                    : syncStatus === 'syncing'
                      ? 'Syncing to Cloud…'
                      : 'Saved locally · Will sync when online'
                  : 'Real-Time Cloud Sync Across APK, EXE & Web'}
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 500,
              }}
            >
              Get Aurora Apps (Android APK, Windows EXE & Web)
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setInstallModalOpen(false)}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Direct Native Download Cards: Android .apk + Windows .exe */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 10,
          }}
        >
          {/* Android APK Card */}
          <div
            style={{
              padding: 14,
              borderRadius: 16,
              background: 'rgba(86, 240, 190, 0.09)',
              border: '1px solid rgba(94, 244, 196, 0.34)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Smartphone size={18} color="#56f0be" />
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>Android App</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                  Signed installable .apk
                </div>
              </div>
            </div>
            <a
              href={ANDROID_APK_URL}
              target="_blank"
              rel="noreferrer"
              className="pill-mint-btn"
              style={{
                textDecoration: 'none',
                textAlign: 'center',
                padding: '9px 14px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Download size={14} />
              <span>Download .APK</span>
            </a>
          </div>

          {/* Windows EXE Card */}
          <div
            style={{
              padding: 14,
              borderRadius: 16,
              background: 'rgba(66, 196, 255, 0.09)',
              border: '1px solid rgba(102, 212, 255, 0.34)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Laptop size={18} color="#66d4ff" />
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>Windows PC App</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                  Desktop Portable & Setup .exe
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <a
                href={WIN_PORTABLE_URL}
                target="_blank"
                rel="noreferrer"
                className="pill-white-btn"
                style={{
                  flex: 1,
                  textDecoration: 'none',
                  textAlign: 'center',
                  padding: '9px 10px',
                  fontSize: 12.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                <Download size={13} />
                <span>Portable .EXE</span>
              </a>
              <a
                href={WIN_SETUP_URL}
                target="_blank"
                rel="noreferrer"
                style={{
                  textDecoration: 'none',
                  padding: '9px 10px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.1)',
                  fontSize: 12,
                  fontWeight: 500,
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                Setup
              </a>
            </div>
          </div>
        </div>

        {/* Native PWA Install shortcut when available */}
        {canInstallPWA && !isStandaloneApp && (
          <button
            type="button"
            onClick={() => triggerPWAInstall()}
            style={{
              padding: '10px 16px',
              borderRadius: 13,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              fontSize: 13,
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Globe size={15} color="#56f0be" />
            <span>Or Install Instant Web App in 1 Click</span>
          </button>
        )}

        {/* QR Code + Website URL */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
            padding: 14,
            borderRadius: 16,
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
          }}
        >
          <img
            src={qrUrl}
            alt="Scan to open Aurora on your phone"
            width={104}
            height={104}
            style={{
              borderRadius: 12,
              border: '1px solid rgba(94, 244, 196, 0.35)',
              background: '#0b141a',
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              Web App & Phone QR Code
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Scan with your phone to open the website or grab the Android APK. Sign in with the{' '}
              <strong style={{ color: '#fff' }}>same account</strong> on Android, Windows, and Web — everything syncs live!
            </p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                readOnly
                value={LIVE_URL}
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '7px 10px',
                  borderRadius: 10,
                  background: 'rgba(8, 14, 18, 0.65)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  padding: '7px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.1)',
                  fontSize: 12,
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  whiteSpace: 'nowrap',
                }}
              >
                {copied ? <Check size={13} color="#56f0be" /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Device Guide Tabs */}
        <div
          className="segmented-bar"
          style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr' }}
        >
          <button
            type="button"
            className={`segmented-item ${deviceTab === 'android' ? 'active' : ''}`}
            onClick={() => setDeviceTab('android')}
          >
            Android (.APK)
          </button>
          <button
            type="button"
            className={`segmented-item ${deviceTab === 'pc' ? 'active' : ''}`}
            onClick={() => setDeviceTab('pc')}
          >
            Windows (.EXE)
          </button>
          <button
            type="button"
            className={`segmented-item ${deviceTab === 'iphone' ? 'active' : ''}`}
            onClick={() => setDeviceTab('iphone')}
          >
            iPhone / iPad
          </button>
        </div>

        <div
          style={{
            padding: '13px 15px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.035)',
            border: '1px solid rgba(255,255,255,0.08)',
            fontSize: 13,
            lineHeight: 1.6,
            color: 'rgba(235, 248, 244, 0.9)',
          }}
        >
          {deviceTab === 'android' && (
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <li>Tap <strong>Download .APK</strong> above on your Android phone.</li>
              <li>Open the downloaded <code>Aurora-2027-Android.apk</code> file (allow install from browser if prompted).</li>
              <li>Open <strong>Aurora 2027</strong> and sign in with your account to sync live with your PC.</li>
            </ol>
          )}
          {deviceTab === 'pc' && (
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <li>Click <strong>Portable .EXE</strong> (runs instantly without installing) or <strong>Setup</strong> (adds Desktop & Start Menu shortcuts).</li>
              <li>If Windows SmartScreen appears, click <strong>More info → Run anyway</strong>.</li>
              <li>Sign in with your account — changes appear immediately on your phone!</li>
            </ol>
          )}
          {deviceTab === 'iphone' && (
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <li>Open the website link in <strong>Safari</strong> on iPhone/iPad.</li>
              <li>Tap <Share size={13} style={{ verticalAlign: 'middle' }} /> <strong>Share → Add to Home Screen → Add</strong>.</li>
              <li>Launch Aurora full-screen from your Home Screen with real-time sync.</li>
            </ol>
          )}
        </div>

        <a
          href={RELEASES_URL}
          target="_blank"
          rel="noreferrer"
          style={{
            alignSelf: 'flex-end',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 12,
            color: 'var(--text-secondary)',
            textDecoration: 'underline',
            textUnderlineOffset: 3,
          }}
        >
          <span>View all releases on GitHub</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
};
