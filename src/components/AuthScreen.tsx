import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

export const AuthScreen: React.FC = () => {
  const { signUp, signIn, enterDemoMode, setInstallModalOpen } = usePlanner();

  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [confirmEmailSent, setConfirmEmailSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConfirmEmailSent(false);
    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const res = await signUp(name, email, password);
        if (!res.ok) {
          setError(res.error);
        } else if (res.needsEmailConfirm) {
          setConfirmEmailSent(true);
        }
      } else {
        const res = await signIn(email, password);
        if (!res.ok) {
          setError(res.error);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 20,
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 16px',
        overflowY: 'auto',
      }}
    >
      <div
        className="glass-card-deep fade-in-view"
        style={{
          width: '100%',
          maxWidth: 460,
          padding: '28px 26px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Header / Brand */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 48,
              height: 48,
              margin: '0 auto 12px',
              borderRadius: 16,
              background:
                'radial-gradient(circle at 35% 30%, rgba(110, 250, 204, 0.45), rgba(32, 138, 108, 0.25))',
              border: '1px solid rgba(110, 250, 204, 0.45)',
              boxShadow: '0 0 26px rgba(74, 242, 184, 0.32)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={22} color="#75ffd2" />
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 27,
              fontWeight: 500,
              letterSpacing: '-0.025em',
              color: '#ffffff',
            }}
          >
            Aurora 2027
          </h1>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 6,
              padding: '3px 11px',
              borderRadius: 999,
              background: 'rgba(86, 240, 190, 0.12)',
              border: '1px solid rgba(94, 244, 196, 0.28)',
              fontSize: 12,
              color: 'var(--mint-bright)',
            }}
          >
            <Cloud size={13} />
            <span>Phone & PC real-time cloud sync</span>
          </div>
        </div>

        {confirmEmailSent ? (
          <div
            style={{
              padding: '18px 16px',
              borderRadius: 16,
              background: 'rgba(86, 240, 190, 0.12)',
              border: '1px solid rgba(94, 244, 196, 0.4)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              textAlign: 'center',
            }}
          >
            <CheckCircle2 size={28} color="#56f0be" />
            <div style={{ fontSize: 16, fontWeight: 600 }}>
              Confirm your email to activate sync
            </div>
            <p
              style={{
                fontSize: 13.5,
                color: 'rgba(232, 246, 242, 0.88)',
                lineHeight: 1.5,
              }}
            >
              We sent a confirmation link to <strong>{email}</strong>. Click it
              on your phone or PC, then sign in with the same account on both
              devices!
            </p>
            <button
              type="button"
              className="pill-white-btn"
              onClick={() => {
                setConfirmEmailSent(false);
                setMode('signin');
              }}
              style={{ marginTop: 4 }}
            >
              Go to Sign In
            </button>
          </div>
        ) : (
          <>
            {/* Mode Switcher */}
            <div
              className="segmented-bar"
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
              }}
            >
              <button
                type="button"
                className={`segmented-item ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
              >
                Create Account
              </button>
              <button
                type="button"
                className={`segmented-item ${mode === 'signin' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
              >
                Sign In
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              {mode === 'signup' && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Your name
                  </span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '11px 14px',
                      borderRadius: 13,
                      background: 'rgba(8, 14, 18, 0.62)',
                      border: '1px solid rgba(255, 255, 255, 0.11)',
                    }}
                  >
                    <User size={16} color="rgba(220,238,236,0.5)" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Khalil"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={{
                        flex: 1,
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        fontSize: 15,
                      }}
                    />
                  </div>
                </label>
              )}

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Email
                </span>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 14px',
                    borderRadius: 13,
                    background: 'rgba(8, 14, 18, 0.62)',
                    border: '1px solid rgba(255, 255, 255, 0.11)',
                  }}
                >
                  <Mail size={16} color="rgba(220,238,236,0.5)" />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontSize: 15,
                    }}
                  />
                </div>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Password
                </span>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 14px',
                    borderRadius: 13,
                    background: 'rgba(8, 14, 18, 0.62)',
                    border: '1px solid rgba(255, 255, 255, 0.11)',
                  }}
                >
                  <Lock size={16} color="rgba(220,238,236,0.5)" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder={
                      mode === 'signup' ? 'At least 6 characters' : 'Enter password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontSize: 15,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{ color: 'var(--text-muted)', display: 'inline-flex' }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              {error && (
                <div
                  style={{
                    fontSize: 13,
                    color: '#fca5a5',
                    background: 'rgba(248, 113, 113, 0.14)',
                    border: '1px solid rgba(248, 113, 113, 0.3)',
                    borderRadius: 11,
                    padding: '9px 12px',
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="pill-mint-btn"
                style={{
                  marginTop: 4,
                  padding: '12px 20px',
                  fontSize: 14.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <span>
                  {submitting
                    ? 'Connecting...'
                    : mode === 'signup'
                      ? 'Create Cloud Account'
                      : 'Sign In & Sync'}
                </span>
                <ArrowRight size={16} />
              </button>
            </form>
          </>
        )}

        {/* Secondary actions: Demo + Install App */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={enterDemoMode}
            style={{
              padding: '10px 14px',
              borderRadius: 13,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.11)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 13.5,
              fontWeight: 500,
              color: 'rgba(235, 248, 244, 0.9)',
            }}
          >
            <Compass size={16} color="#56f0be" />
            <span>Explore Interactive Demo (Sample Data)</span>
          </button>

          <button
            type="button"
            onClick={() => setInstallModalOpen(true)}
            style={{
              padding: '9px 14px',
              borderRadius: 13,
              background: 'rgba(66, 196, 255, 0.1)',
              border: '1px solid rgba(102, 212, 255, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 500,
              color: '#b8efff',
            }}
          >
            <Smartphone size={15} />
            <span>Install App on Phone & PC</span>
          </button>
        </div>

        <p
          style={{
            fontSize: 11.5,
            color: 'var(--text-muted)',
            textAlign: 'center',
            lineHeight: 1.45,
          }}
        >
          Sign in with the same email & password on your phone and PC — tasks,
          workouts, water, habits, and goals sync live automatically.
        </p>
      </div>
    </div>
  );
};
