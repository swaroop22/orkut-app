import React, { useState } from 'react';
import { isGoogleEnabled } from '../lib/supabase';
import { supabaseService } from '../services/supabaseService';
import { AuthMode, LoginFormData, SignUpFormData } from '../types';

interface AuthPageProps {
  initialMode?: AuthMode;
  onAuthenticated: (message: string) => void;
  onDemoLogin?: () => void;
  onNavigateHome?: () => void;
}

/**
 * AuthPage Component (Orkiva EVOLUTION)
 * Responsive 2-column enterprise authentication interface with WCAG 2.1 AA accessibility,
 * live password strength evaluation, form validation, and Orkiva purple brand tokens.
 */
export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onAuthenticated,
  onDemoLogin,
  onNavigateHome
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Login Form State
  const [loginForm, setLoginForm] = useState<LoginFormData>({
    email: '',
    password: ''
  });

  // Sign-Up Form State
  const [signUpForm, setSignUpForm] = useState<SignUpFormData>({
    fullName: '',
    username: '',
    email: '',
    password: '',
    birthday: '',
    city: ''
  });

  const [newPassword, setNewPassword] = useState('');

  // Inline Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Password strength calculation (0 to 3)
  const calculatePasswordStrength = (pass: string): { score: number; label: string; color: string } => {
    if (!pass) return { score: 0, label: '', color: '#E8DFF5' };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (pass.length >= 8 && /[A-Z]/.test(pass) && /[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass) && pass.length >= 10) score += 1;

    switch (score) {
      case 1:
        return { score: 1, label: 'Weak', color: '#D93025' };
      case 2:
        return { score: 2, label: 'Medium', color: '#f59e0b' };
      case 3:
        return { score: 3, label: 'Strong', color: '#16a34a' };
      default:
        return { score: 1, label: 'Weak', color: '#D93025' };
    }
  };

  const passwordStrength = calculatePasswordStrength(signUpForm.password);

  const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const showErrors = (newErrors: Record<string, string>): boolean => {
    setErrors(newErrors);
    return Object.keys(newErrors).length > 0;
  };

  // Run an account request with shared loading and error handling
  const submit = async (action: () => Promise<void>) => {
    setIsLoading(true);
    setSuccessMessage('');
    try {
      await action();
    } catch (err) {
      setErrors({ form: err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!isEmail(loginForm.email)) newErrors.email = 'Please enter a valid email address.';
    if (!loginForm.password) newErrors.password = 'Password is required.';
    if (showErrors(newErrors)) return;

    submit(async () => {
      await supabaseService.signInWithEmail(loginForm.email.trim(), loginForm.password);
      onAuthenticated('Welcome back! You are signed in to Orkiva.');
    });
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const username = signUpForm.username.trim().toLowerCase();
    const newErrors: Record<string, string> = {};
    if (!signUpForm.fullName.trim()) newErrors.fullName = 'Please enter your full name.';
    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      newErrors.username = 'Use 3 to 30 letters, numbers or underscores.';
    }
    if (!isEmail(signUpForm.email)) newErrors.email = 'Please enter a valid email address.';
    if (signUpForm.password.length < 8) newErrors.password = 'Password must be at least 8 characters.';
    if (showErrors(newErrors)) return;

    submit(async () => {
      const needsConfirmation = await supabaseService.signUpWithEmail({
        email: signUpForm.email.trim(),
        password: signUpForm.password,
        fullName: signUpForm.fullName.trim(),
        username,
        birthday: signUpForm.birthday.trim(),
        city: signUpForm.city.trim()
      });
      if (needsConfirmation) {
        switchMode('login');
        setSuccessMessage(
          'Check your email for a link to confirm your account. If you already have an account, sign in or reset your password.'
        );
      } else {
        onAuthenticated('Account created! Welcome to Orkiva.');
      }
    });
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showErrors(isEmail(loginForm.email) ? {} : { email: 'Please enter a valid email address.' })) return;

    submit(async () => {
      await supabaseService.sendPasswordReset(loginForm.email.trim());
      setSuccessMessage('If that email has an account, a reset link is on its way.');
    });
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showErrors(newPassword.length < 8 ? { password: 'Password must be at least 8 characters.' } : {})) return;

    submit(async () => {
      await supabaseService.updatePassword(newPassword);
      onAuthenticated('Your password has been changed.');
    });
  };

  const headings: Record<AuthMode, string> = {
    login: 'Sign in to Orkiva',
    signup: 'Join Orkiva Today',
    forgot: 'Reset your password',
    reset: 'Choose a new password'
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setErrors({});
    setSuccessMessage('');
  };

  return (
    <div className="auth-page-root">
      {/* Top Identity Header Bar */}
      <header className="auth-top-header" role="banner">
        <div className="auth-header-container">
          <div
            className="auth-brand-logo-unit"
            onClick={onNavigateHome}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateHome && onNavigateHome();
              }
            }}
            aria-label="Orkiva Home — Old Friends. New Connections."
          >
            <img
              src="/orkiva-logo.png"
              alt="Orkiva Logo"
              className="auth-header-logo-img"
              loading="eager"
            />
            <div className="auth-brand-titles">
              <div className="auth-brand-row">
                <span className="auth-logo-title">Orkiva</span>
                <span className="auth-evolution-pill">EVOLUTION</span>
              </div>
              <span className="auth-header-tagline">Old Friends. New Connections.</span>
            </div>
          </div>

          <div className="auth-header-actions">
            <span className="auth-header-notice">
              {mode !== 'signup' ? 'New to Orkiva?' : 'Already have an account?'}
            </span>
            <button
              type="button"
              className="btn-primary auth-header-switch-btn"
              onClick={() => switchMode(mode !== 'signup' ? 'signup' : 'login')}
            >
              {mode !== 'signup' ? 'Join Now' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Responsive Body */}
      <main className="auth-main-container" role="main">
        <div className="auth-columns-wrapper">
          {/* ================= LEFT COLUMN: Brand & Value Proposition ================= */}
          <section className="auth-left-column" aria-label="About Orkiva EVOLUTION">
            {/* Main Welcome Card */}
            <div className="orkut-card auth-welcome-card">
              <div className="card-header auth-welcome-header">
                <h1 className="card-title auth-welcome-title">
                  <span className="card-title-icon" aria-hidden="true">🌐</span>
                  <span>Welcome to Orkiva EVOLUTION</span>
                </h1>
              </div>

              <div className="card-body auth-welcome-body">
                {/* Brand Hero Graphic in card */}
                <div className="auth-card-hero">
                  <img
                    src="/orkiva-logo.png"
                    alt="Orkiva Logo"
                    className="auth-hero-logo"
                  />
                  <div className="auth-hero-text">
                    <div className="auth-hero-name">
                      Orkiva <span className="auth-hero-badge">EVOLUTION</span>
                    </div>
                    <div className="auth-hero-tagline">“Old Friends. New Connections.”</div>
                    <div className="auth-hero-subtext">A new era of meaningful connections.</div>
                  </div>
                </div>

                {/* 3 Bulleted Highlights */}
                <ul className="auth-highlights-list">
                  <li className="highlight-item">
                    <div className="highlight-icon-box" aria-hidden="true">
                      <span>📄</span>
                    </div>
                    <div className="highlight-text-box">
                      <strong>Connect with friends and family</strong> using scraps, testimonials, and instant social updates.
                    </div>
                  </li>

                  <li className="highlight-item">
                    <div className="highlight-icon-box" aria-hidden="true">
                      <span>👥</span>
                    </div>
                    <div className="highlight-text-box">
                      <strong>Discover new people</strong> through vibrant interest-based communities, groups, and mutual circles.
                    </div>
                  </li>

                  <li className="highlight-item">
                    <div className="highlight-icon-box" aria-hidden="true">
                      <span>📷</span>
                    </div>
                    <div className="highlight-text-box">
                      <strong>Share your photos &amp; passions</strong> in a clutter-free, privacy-first space designed for genuine human friendship.
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* ================= RIGHT COLUMN: Interactive Login / Sign-Up Card ================= */}
          <section className="auth-right-column" aria-label="Account Access">
            <div className="orkut-card auth-form-card">
              {/* Header Bar with smooth toggle */}
              <div className="card-header auth-form-header">
                <h2 className="card-title auth-form-title">
                  <span className="card-title-icon" aria-hidden="true">
                    {mode === 'signup' ? '✨' : '🔑'}
                  </span>
                  <span>{headings[mode]}</span>
                </h2>

                <div className="auth-tab-pill-group" role="tablist" aria-label="Authentication mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    className={`auth-tab-pill ${mode === 'login' ? 'active' : ''}`}
                    onClick={() => switchMode('login')}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    className={`auth-tab-pill ${mode === 'signup' ? 'active' : ''}`}
                    onClick={() => switchMode('signup')}
                  >
                    Join Free
                  </button>
                </div>
              </div>

              <div className="card-body auth-form-body">
                {/* Success Banner */}
                {successMessage && (
                  <div className="auth-success-banner" role="status">
                    <span className="banner-icon">✓</span>
                    <span>{successMessage}</span>
                  </div>
                )}

                {errors.form && (
                  <div className="auth-inline-error" role="alert" style={{ marginBottom: '10px' }}>{errors.form}</div>
                )}

                {/* ================= LOGIN FORM ================= */}
                {mode === 'login' && (
                  <form onSubmit={handleLoginSubmit} noValidate aria-label="Sign in to your Orkiva account">
                    <div className="form-group">
                      <label htmlFor="login-email" className="form-label">
                        Email Address <span className="required-star">*</span>
                      </label>
                      <input
                        id="login-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={loginForm.email}
                        onChange={(e) => {
                          setLoginForm({ ...loginForm, email: e.target.value });
                          if (errors.email) {
                            setErrors({ ...errors, email: '' });
                          }
                        }}
                        className={`form-input auth-text-input ${errors.email ? 'input-error' : ''}`}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'login-email-error' : undefined}
                      />
                      {errors.email && (
                        <div id="login-email-error" className="auth-inline-error" role="alert">
                          {errors.email}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <div className="form-label-row">
                        <label htmlFor="login-password" className="form-label">
                          Password <span className="required-star">*</span>
                        </label>
                        <button
                          type="button"
                          className="orkut-link forgot-pwd-link"
                          onClick={() => switchMode('forgot')}
                        >
                          Forgot password?
                        </button>
                      </div>

                      <div className="password-input-wrapper">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          autoComplete="current-password"
                          placeholder="Enter your password"
                          value={loginForm.password}
                          onChange={(e) => {
                            setLoginForm({ ...loginForm, password: e.target.value });
                            if (errors.password) {
                              setErrors({ ...errors, password: '' });
                            }
                          }}
                          className={`form-input auth-text-input ${errors.password ? 'input-error' : ''}`}
                          aria-invalid={!!errors.password}
                          aria-describedby={errors.password ? 'login-password-error' : undefined}
                        />
                        <button
                          type="button"
                          className="pwd-toggle-btn"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          title={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? '🙈' : '👁️'}
                        </button>
                      </div>

                      {errors.password && (
                        <div id="login-password-error" className="auth-inline-error" role="alert">
                          {errors.password}
                        </div>
                      )}
                    </div>

                    {/* Submit Actions */}
                    <div className="auth-submit-row">
                      <button
                        type="submit"
                        className="btn-primary auth-submit-btn"
                        disabled={isLoading}
                        aria-busy={isLoading}
                      >
                        {isLoading ? (
                          <span className="btn-spinner-content">
                            <span className="auth-spinner" aria-hidden="true" />
                            Signing in...
                          </span>
                        ) : (
                          'Sign In'
                        )}
                      </button>

                      {isGoogleEnabled && (
                        <button
                          type="button"
                          className="btn-subtle demo-fill-btn"
                          onClick={() => submit(() => supabaseService.signInWithGoogle())}
                          disabled={isLoading}
                        >
                          Continue with Google
                        </button>
                      )}

                      {/* Local development only */}
                      {onDemoLogin && (
                        <button type="button" className="btn-subtle demo-fill-btn" onClick={onDemoLogin} disabled={isLoading}>
                          ✨ Demo login (sample data)
                        </button>
                      )}
                    </div>
                  </form>
                )}

                {/* ================= PASSWORD RESET ================= */}
                {mode === 'forgot' && (
                  <form onSubmit={handleForgotSubmit} noValidate aria-label="Request a password reset link">
                    <div className="form-group">
                      <label htmlFor="forgot-email" className="form-label">Email Address</label>
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                        className={`form-input auth-text-input ${errors.email ? 'input-error' : ''}`}
                        aria-invalid={!!errors.email}
                      />
                      {errors.email && <div className="auth-inline-error" role="alert">{errors.email}</div>}
                    </div>
                    <div className="auth-submit-row">
                      <button type="submit" className="btn-primary auth-submit-btn" disabled={isLoading}>
                        {isLoading ? 'Sending...' : 'Send reset link'}
                      </button>
                    </div>
                  </form>
                )}

                {mode === 'reset' && (
                  <form onSubmit={handleResetSubmit} noValidate aria-label="Choose a new password">
                    <div className="form-group">
                      <label htmlFor="reset-password" className="form-label">New Password</label>
                      <input
                        id="reset-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={`form-input auth-text-input ${errors.password ? 'input-error' : ''}`}
                        aria-invalid={!!errors.password}
                      />
                      {errors.password && <div className="auth-inline-error" role="alert">{errors.password}</div>}
                    </div>
                    <div className="auth-submit-row">
                      <button type="submit" className="btn-primary auth-submit-btn" disabled={isLoading}>
                        {isLoading ? 'Saving...' : 'Save new password'}
                      </button>
                      <button type="button" className="btn-subtle demo-fill-btn" onClick={() => switchMode('forgot')}>
                        Request a new link
                      </button>
                    </div>
                  </form>
                )}

                {/* ================= SIGN-UP FORM ================= */}
                {mode === 'signup' && (
                  <form onSubmit={handleSignUpSubmit} noValidate aria-label="Create a new Orkiva account">
                    <div className="form-group">
                      <label htmlFor="signup-fullname" className="form-label">
                        Full Name <span className="required-star">*</span>
                      </label>
                      <input
                        id="signup-fullname"
                        type="text"
                        name="fullName"
                        autoComplete="name"
                        placeholder="e.g. Asha Kumar"
                        value={signUpForm.fullName}
                        onChange={(e) => {
                          setSignUpForm({ ...signUpForm, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: '' });
                        }}
                        className={`form-input auth-text-input ${errors.fullName ? 'input-error' : ''}`}
                        aria-invalid={!!errors.fullName}
                      />
                      {errors.fullName && (
                        <div className="auth-inline-error" role="alert">{errors.fullName}</div>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="signup-username" className="form-label">
                        Username <span className="required-star">*</span>
                      </label>
                      <input
                        id="signup-username"
                        type="text"
                        autoComplete="username"
                        autoCapitalize="none"
                        placeholder="e.g. asha_k"
                        value={signUpForm.username}
                        onChange={(e) => {
                          setSignUpForm({ ...signUpForm, username: e.target.value });
                          if (errors.username) setErrors({ ...errors, username: '' });
                        }}
                        className={`form-input auth-text-input ${errors.username ? 'input-error' : ''}`}
                        aria-invalid={!!errors.username}
                      />
                      {errors.username && (
                        <div className="auth-inline-error" role="alert">{errors.username}</div>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="signup-email" className="form-label">
                        Email Address <span className="required-star">*</span>
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={signUpForm.email}
                        onChange={(e) => {
                          setSignUpForm({ ...signUpForm, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                        className={`form-input auth-text-input ${errors.email ? 'input-error' : ''}`}
                        aria-invalid={!!errors.email}
                      />
                      {errors.email && (
                        <div className="auth-inline-error" role="alert">{errors.email}</div>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="signup-password" className="form-label">
                        Password <span className="required-star">*</span>
                      </label>
                      <div className="password-input-wrapper">
                        <input
                          id="signup-password"
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          autoComplete="new-password"
                          placeholder="At least 8 characters"
                          value={signUpForm.password}
                          onChange={(e) => {
                            setSignUpForm({ ...signUpForm, password: e.target.value });
                            if (errors.password) setErrors({ ...errors, password: '' });
                          }}
                          className={`form-input auth-text-input ${errors.password ? 'input-error' : ''}`}
                          aria-invalid={!!errors.password}
                        />
                        <button
                          type="button"
                          className="pwd-toggle-btn"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? '🙈' : '👁️'}
                        </button>
                      </div>

                      {/* Live Password Strength Indicator */}
                      {signUpForm.password && (
                        <div className="password-strength-container" aria-live="polite">
                          <div className="strength-meter-bar">
                            <div
                              className="strength-meter-fill"
                              style={{
                                width: `${(passwordStrength.score / 3) * 100}%`,
                                backgroundColor: passwordStrength.color
                              }}
                            />
                          </div>
                          <span className="strength-label" style={{ color: passwordStrength.color }}>
                            Strength: <strong>{passwordStrength.label}</strong>
                          </span>
                        </div>
                      )}

                      {errors.password && (
                        <div className="auth-inline-error" role="alert">{errors.password}</div>
                      )}
                    </div>

                    {/* Birthday and City in aligned grid */}
                    <div className="form-row-2col">
                      <div className="form-group">
                        <label htmlFor="signup-birthday" className="form-label">
                          Birthday (optional, public)
                        </label>
                        <input
                          id="signup-birthday"
                          type="text"
                          placeholder="e.g. Dec 14"
                          value={signUpForm.birthday}
                          onChange={(e) => {
                            setSignUpForm({ ...signUpForm, birthday: e.target.value });
                            if (errors.birthday) setErrors({ ...errors, birthday: '' });
                          }}
                          className={`form-input auth-text-input ${errors.birthday ? 'input-error' : ''}`}
                          aria-invalid={!!errors.birthday}
                        />
                        {errors.birthday && (
                          <div className="auth-inline-error" role="alert">{errors.birthday}</div>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="signup-city" className="form-label">
                          City (optional, public)
                        </label>
                        <input
                          id="signup-city"
                          type="text"
                          placeholder="e.g. Houston, TX"
                          value={signUpForm.city}
                          onChange={(e) => {
                            setSignUpForm({ ...signUpForm, city: e.target.value });
                            if (errors.city) setErrors({ ...errors, city: '' });
                          }}
                          className={`form-input auth-text-input ${errors.city ? 'input-error' : ''}`}
                          aria-invalid={!!errors.city}
                        />
                        {errors.city && (
                          <div className="auth-inline-error" role="alert">{errors.city}</div>
                        )}
                      </div>
                    </div>

                    {/* Terms notice */}
                    <p className="auth-terms-note">
                      By clicking Create Account, you agree to Orkiva&apos;s Terms of Service and friendly community guidelines.
                    </p>

                    <div className="auth-submit-row">
                      <button
                        type="submit"
                        className="btn-primary auth-submit-btn"
                        disabled={isLoading}
                        aria-busy={isLoading}
                      >
                        {isLoading ? (
                          <span className="btn-spinner-content">
                            <span className="auth-spinner" aria-hidden="true" />
                            Creating Account...
                          </span>
                        ) : (
                          'Create Account'
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Bottom Callout Switcher Box */}
            <div className="orkut-card auth-bottom-callout">
              <div className="card-body callout-body-content">
                {mode === 'login' ? (
                  <div className="callout-text-row">
                    <span>Not a member yet?</span>
                    <button
                      type="button"
                      className="orkut-link callout-action-btn"
                      onClick={() => switchMode('signup')}
                    >
                      Join Orkiva Now — it&apos;s free! &raquo;
                    </button>
                  </div>
                ) : (
                  <div className="callout-text-row">
                    <span>Already have an account?</span>
                    <button
                      type="button"
                      className="orkut-link callout-action-btn"
                      onClick={() => switchMode('login')}
                    >
                      Sign In &raquo;
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Reusable Orkiva Brand Footer */}
      <footer className="orkiva-footer" role="contentinfo">
        <div className="orkiva-footer-content">
          <div className="orkiva-footer-top">
            <div className="orkiva-footer-brand">
              <img src="/orkiva-logo.png" alt="Orkiva Logo" className="footer-logo-img" loading="lazy" />
              <div className="footer-brand-text">
                <span className="footer-brand-title">Orkiva</span>
                <span className="footer-tagline">&ldquo;Old Friends. New Connections.&rdquo;</span>
              </div>
            </div>
            <div className="footer-evolution-badge">
              A new era of meaningful connections.
            </div>
          </div>
          <div className="footer-bottom-row">
            <nav className="footer-nav-links" aria-label="Footer links">
              <span className="orkut-link" onClick={() => switchMode('login')}>Sign In</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => switchMode('signup')}>Join Orkiva</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => alert('About Orkiva EVOLUTION: The modern revival of nostalgic social networking.')}>About</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => alert('Orkiva Safety: Privacy-first, authentic social interaction.')}>Safety Center</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => alert('Terms of Service and Community Conduct')}>Terms</span>
            </nav>
            <div className="footer-copyright">
              &copy; {new Date().getFullYear()} Orkiva. Old Friends. New Connections.
            </div>
          </div>
        </div>
      </footer>

      {/* Component Styles adhering to Design Tokens */}
      <style>{`
        .auth-page-root {
          min-height: 100vh;
          background-color: var(--color-surface-page, #F6F3FC);
          display: flex;
          flex-direction: column;
        }

        .auth-top-header {
          background: #ffffff;
          border-bottom: 1px solid var(--color-border-card, #D8CBF0);
          padding: 8px 0;
        }

        .auth-header-container {
          max-width: 960px;
          margin: 0 auto;
          padding: 0 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .auth-brand-logo-unit {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          user-select: none;
        }

        .auth-header-logo-img {
          height: 38px;
          width: auto;
          object-fit: contain;
        }

        .auth-brand-titles {
          display: flex;
          flex-direction: column;
          line-height: 1.1;
        }

        .auth-brand-row {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }

        .auth-logo-title {
          font-family: "Trebuchet MS", Arial, sans-serif;
          font-size: 24px;
          font-weight: 800;
          color: var(--color-brand-hover, #4B2C85);
          letter-spacing: -0.5px;
        }

        .auth-evolution-pill {
          font-size: 9px;
          text-transform: uppercase;
          color: var(--color-brand-accent, #845EC2);
          font-weight: 700;
          letter-spacing: 0.5px;
          background: var(--color-surface-header, #EAE2F8);
          padding: 1px 5px;
          border-radius: 3px;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .auth-header-tagline {
          font-size: 10px;
          color: var(--color-brand-primary, #6A42B8);
          font-style: italic;
          font-weight: 600;
        }

        .auth-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .auth-header-notice {
          font-size: 11px;
          color: var(--color-text-secondary, #555555);
        }

        .auth-header-switch-btn {
          font-size: 11px;
          padding: 3px 10px;
        }

        /* Main Container */
        .auth-main-container {
          max-width: 960px;
          width: 100%;
          margin: 18px auto 30px auto;
          padding: 0 16px;
          flex: 1;
        }

        .auth-columns-wrapper {
          display: flex;
          gap: 16px;
          align-items: flex-start;
        }

        .auth-left-column {
          flex: 1.15;
          min-width: 0;
        }

        .auth-right-column {
          flex: 0.95;
          min-width: 0;
        }

        @media (max-width: 780px) {
          .auth-columns-wrapper {
            flex-direction: column;
          }
          .auth-left-column,
          .auth-right-column {
            width: 100%;
          }
        }

        /* Left Column Styles */
        .auth-welcome-card {
          margin-bottom: 12px;
        }

        .auth-welcome-header,
        .auth-featured-header {
          background: var(--color-surface-header, #EAE2F8);
          border-bottom: 1px solid var(--color-border-card, #D8CBF0);
          padding: 6px 10px;
        }

        .auth-welcome-title,
        .auth-featured-title {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-text-header, #4B2C85);
        }

        .auth-welcome-body {
          padding: 14px 16px;
        }

        .auth-card-hero {
          display: flex;
          align-items: center;
          gap: 14px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--color-border-subtle, #E8DFF5);
          margin-bottom: 14px;
        }

        .auth-hero-logo {
          width: 58px;
          height: 58px;
          object-fit: contain;
          flex-shrink: 0;
        }

        .auth-hero-name {
          font-family: "Trebuchet MS", Arial, sans-serif;
          font-size: 18px;
          font-weight: 800;
          color: var(--color-brand-hover, #4B2C85);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .auth-hero-badge {
          font-size: 8px;
          font-weight: 700;
          color: var(--color-brand-accent, #845EC2);
          background: var(--color-surface-header, #EAE2F8);
          border: 1px solid var(--color-border-card, #D8CBF0);
          padding: 1px 4px;
          border-radius: 3px;
        }

        .auth-hero-tagline {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-brand-primary, #6A42B8);
          margin: 2px 0;
        }

        .auth-hero-subtext {
          font-size: 11px;
          color: var(--color-text-secondary, #555555);
        }

        .auth-highlights-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .highlight-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .highlight-icon-box {
          width: 28px;
          height: 28px;
          background: var(--color-surface-header, #EAE2F8);
          border: 1px solid var(--color-border-card, #D8CBF0);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          flex-shrink: 0;
        }

        .highlight-text-box {
          font-size: 11px;
          line-height: 1.45;
          color: var(--color-text-primary, #333333);
        }

        .highlight-text-box strong {
          color: var(--color-text-header, #4B2C85);
        }

        /* Featured Mini Card */
        .featured-badge-today {
          font-size: 9px;
          background: var(--color-brand-accent, #845EC2);
          color: #ffffff;
          padding: 1px 6px;
          border-radius: 10px;
          font-weight: 700;
        }

        .auth-featured-body {
          padding: 10px 12px;
        }

        .featured-grid-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .featured-item-box {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .featured-badge-icon {
          width: 32px;
          height: 32px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 14px;
          flex-shrink: 0;
        }

        .featured-member-avatar {
          width: 32px;
          height: 32px;
          border-radius: 3px;
          border: 1px solid var(--color-border-card, #D8CBF0);
          object-fit: cover;
          flex-shrink: 0;
        }

        .featured-item-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .featured-item-name {
          font-size: 11px;
          font-weight: 700;
          color: var(--color-text-link, #6A42B8);
        }

        .featured-item-sub {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
        }

        .featured-divider {
          height: 1px;
          background: var(--color-border-subtle, #E8DFF5);
          margin: 2px 0;
        }

        /* Right Column Form Card */
        .auth-form-card {
          margin-bottom: 10px;
        }

        .auth-form-header {
          background: var(--color-surface-header, #EAE2F8);
          border-bottom: 1px solid var(--color-border-card, #D8CBF0);
          padding: 6px 10px;
        }

        .auth-form-title {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-text-header, #4B2C85);
        }

        .auth-tab-pill-group {
          display: flex;
          gap: 2px;
          background: #ffffff;
          padding: 2px;
          border-radius: 3px;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .auth-tab-pill {
          background: transparent;
          border: none;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 8px;
          color: var(--color-brand-primary, #6A42B8);
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.15s ease;
        }

        .auth-tab-pill.active {
          background: var(--color-brand-primary, #6A42B8);
          color: #ffffff;
        }

        .auth-form-body {
          padding: 14px 16px;
        }

        .auth-success-banner {
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #065f46;
          padding: 8px 10px;
          border-radius: 3px;
          font-size: 11px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .form-group {
          margin-bottom: 12px;
        }

        .form-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--color-text-header, #4B2C85);
          margin-bottom: 4px;
        }

        .required-star {
          color: #D93025;
        }

        .form-label-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 4px;
        }

        .forgot-pwd-link {
          font-size: 10px;
          background: transparent;
          border: none;
          padding: 0;
        }

        .auth-text-input {
          width: 100%;
          font-size: 11px;
          padding: 6px 8px;
          border: 1px solid var(--color-border-input, #D8CBF0);
          border-radius: 3px;
        }

        .auth-text-input.input-error {
          border-color: #D93025;
          background-color: #fff8f7;
        }

        .password-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-input-wrapper input {
          padding-right: 32px;
        }

        .pwd-toggle-btn {
          position: absolute;
          right: 6px;
          background: transparent;
          border: none;
          font-size: 13px;
          cursor: pointer;
          padding: 2px;
          display: flex;
          align-items: center;
          color: var(--color-text-secondary, #555555);
        }

        .auth-inline-error {
          color: #D93025;
          font-size: 10px;
          margin-top: 3px;
          font-weight: 600;
        }

        .password-strength-container {
          margin-top: 5px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .strength-meter-bar {
          flex: 1;
          height: 4px;
          background: #E8DFF5;
          border-radius: 2px;
          overflow: hidden;
        }

        .strength-meter-fill {
          height: 100%;
          transition: width 0.25s ease, background-color 0.25s ease;
        }

        .strength-label {
          font-size: 10px;
        }

        .form-row-2col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .remember-me-row {
          margin-bottom: 14px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: var(--color-text-primary, #333333);
          cursor: pointer;
          user-select: none;
        }

        .auth-checkbox {
          accent-color: var(--color-brand-primary, #6A42B8);
          cursor: pointer;
        }

        .auth-terms-note {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
          line-height: 1.35;
          margin-bottom: 12px;
        }

        .auth-submit-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .auth-submit-btn {
          min-width: 110px;
          padding: 6px 16px;
          font-size: 12px;
        }

        .demo-fill-btn {
          font-size: 11px;
          padding: 5px 10px;
        }

        .btn-spinner-content {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .auth-spinner {
          width: 12px;
          height: 12px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: auth-spin 0.6s linear infinite;
          display: inline-block;
        }

        @keyframes auth-spin {
          to { transform: rotate(360deg); }
        }

        /* Bottom Callout Box */
        .auth-bottom-callout {
          background: #ffffff;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .callout-body-content {
          padding: 10px 14px;
        }

        .callout-text-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .callout-action-btn {
          font-weight: 700;
          background: transparent;
          border: none;
          padding: 0;
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
