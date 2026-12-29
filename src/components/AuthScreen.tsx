import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  Compass,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { listSavedAccounts } from '../utils/auth';

export const AuthScreen: React.FC = () => {
  const { signUp, signIn, enterDemoMode } = usePlanner();
  const savedAccounts = useMemo(() => listSavedAccounts(), []);

  const [mode, setMode] = useState<'signup' | 'signin'>(
    savedAccounts.length > 0 ? 'signin' : 'signup'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState(savedAccounts[0]?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'signup'
          ? await signUp(name, email, password)
          : await signIn(email, password);
      if (!res.ok) {
        setError(res.error);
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
        padding: 24,
        overflowY: 'auto',
      }}
    >
      <div
        className="glass-card-deep fade-in-view"
        style={{
          width: '100%',
          maxWidth: 460,
          padding: '32px 30px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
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
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: '-0.025em',
              color: '#ffffff',
            }}
          >
            Aurora 2027
          </h1>
          <p
            style={{
              fontSize: 13.5,
              color: 'var(--text-secondary)',
              marginTop: 5,
              lineHeight: 1.45,
            }}
          >
            {mode === 'signup'
              ? 'Create your personal planner — starts completely fresh with zero fake activity.'
              : 'Welcome back. Sign in to pick up where you left off.'}
          </p>
        </div>

        {/* Mode Switcher: Sign Up / Sign In */}
        <div
          className="segmented-bar"
          style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr' }}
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

        {/* Saved accounts quick-select in Sign In mode */}
        {mode === 'signin' && savedAccounts.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Accounts on this device
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {savedAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setEmail(acc.email)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    fontSize: 12,
                    background:
                      email.toLowerCase() === acc.email
                        ? 'rgba(86, 240, 190, 0.2)'
                        : 'rgba(255, 255, 255, 0.06)',
                    border:
                      email.toLowerCase() === acc.email
                        ? '1px solid rgba(94, 244, 196, 0.45)'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#ffffff',
                  }}
                >
                  {acc.name} ({acc.email})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 13 }}
        >
          {mode === 'signup' && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                    fontSize: 14.5,
                  }}
                />
              </div>
            </label>
          )}

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                  fontSize: 14.5,
                }}
              />
            </div>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                  fontSize: 14.5,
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
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create Account & Start Fresh'
                  : 'Sign In'}
            </span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: 'var(--text-muted)',
            fontSize: 12,
          }}
        >
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.09)' }} />
          <span>or</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.09)' }} />
        </div>

        {/* Explicit Sample Demo Mode Button */}
        <button
          type="button"
          onClick={enterDemoMode}
          style={{
            padding: '11px 16px',
            borderRadius: 14,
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

        <p
          style={{
            fontSize: 11.5,
            color: 'var(--text-muted)',
            textAlign: 'center',
            lineHeight: 1.45,
          }}
        >
          Your account and planner data stay private on this device in local
          browser storage. You can export a JSON backup anytime in Settings.
        </p>
      </div>
    </div>
  );
};
