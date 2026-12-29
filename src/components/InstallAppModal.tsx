import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  Laptop,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

const LIVE_URL = 'https://khalil-bourogaa.github.io/aurora-planner-2027/';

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

  const [deviceTab, setDeviceTab] = useState<'iphone' | 'android' | 'pc'>('iphone');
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
          maxWidth: 580,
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
                    ? 'Cloud Sync Active · Phone & PC Connected'
                    : syncStatus === 'syncing'
                      ? 'Syncing to Cloud...'
                      : 'Saved locally · Will sync when online'
                  : 'Real-Time Cloud Sync Ready'}
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 500,
              }}
            >
              Install Aurora on Phone & PC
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

        {/* Native 1-Click Install CTA when available */}
        {canInstallPWA && !isStandaloneApp && (
          <button
            type="button"
            className="pill-mint-btn"
            onClick={() => triggerPWAInstall()}
            style={{
              padding: '12px 20px',
              fontSize: 14.5,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Download size={16} />
            <span>Install Aurora App on This Device</span>
          </button>
        )}

        {isStandaloneApp && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(86, 240, 190, 0.14)',
              border: '1px solid rgba(94, 244, 196, 0.35)',
              fontSize: 13,
              color: 'var(--mint-bright)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Check size={15} />
            <span>Running as an installed standalone app!</span>
          </div>
        )}

        {/* QR Code + Link for opening on your phone */}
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
            width={108}
            height={108}
            style={{
              borderRadius: 12,
              border: '1px solid rgba(94, 244, 196, 0.35)',
              background: '#0b141a',
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 14.5, fontWeight: 600 }}>
              Open on your phone in 2 seconds
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Scan this QR code with your phone camera, then sign in with the{' '}
              <strong style={{ color: '#fff' }}>same email & password</strong>. Every task, workout set, water glass, and habit syncs live!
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

        {/* Device Install Steps */}
        <div
          className="segmented-bar"
          style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr' }}
        >
          <button
            type="button"
            className={`segmented-item ${deviceTab === 'iphone' ? 'active' : ''}`}
            onClick={() => setDeviceTab('iphone')}
          >
            iPhone / iPad
          </button>
          <button
            type="button"
            className={`segmented-item ${deviceTab === 'android' ? 'active' : ''}`}
            onClick={() => setDeviceTab('android')}
          >
            Android
          </button>
          <button
            type="button"
            className={`segmented-item ${deviceTab === 'pc' ? 'active' : ''}`}
            onClick={() => setDeviceTab('pc')}
          >
            PC / Mac
          </button>
        </div>

        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.035)',
            border: '1px solid rgba(255,255,255,0.08)',
            fontSize: 13.5,
            lineHeight: 1.6,
            color: 'rgba(235, 248, 244, 0.9)',
          }}
        >
          {deviceTab === 'iphone' && (
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Open the link above in <strong>Safari</strong> on your iPhone.</li>
              <li>
                Tap the <Share size={13} style={{ verticalAlign: 'middle' }} />{' '}
                <strong>Share</strong> button at the bottom of Safari.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong> →{' '}
                <strong>Add</strong>. Aurora opens full-screen like a native app!
              </li>
            </ol>
          )}
          {deviceTab === 'android' && (
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Open the link above in <strong>Chrome</strong> on Android.</li>
              <li>
                Tap the <strong>Install App</strong> banner (or menu <strong>⋮ → Install app</strong>).
              </li>
              <li>
                Aurora is added directly to your app drawer and Home Screen with full-screen UI.
              </li>
            </ol>
          )}
          {deviceTab === 'pc' && (
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>
                Open Aurora in <strong>Chrome</strong> or <strong>Microsoft Edge</strong> on your PC/Mac.
              </li>
              <li>
                Click the <Laptop size={13} style={{ verticalAlign: 'middle' }} />{' '}
                <strong>Install</strong> icon on the right side of the address bar (or the green Install button above).
              </li>
              <li>
                Aurora installs as a dedicated desktop app with its own taskbar icon and window!
              </li>
            </ol>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: 'var(--text-muted)',
          }}
        >
          <Smartphone size={14} />
          <span>Tip: Create an account once, then sign in on both Phone and PC to stay synced live.</span>
        </div>
      </div>
    </div>
  );
};
