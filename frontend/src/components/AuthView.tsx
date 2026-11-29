import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Circle,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  Tag,
  UserCheck,
} from 'lucide-react';
import { AppView, StudentUser } from '../types';
import { ACADEMIC_PROGRAMS } from '../data/mockListings';
import { apiLogin, apiRegister } from '../services/api';

interface AuthViewProps {
  onAuthenticated: (user: StudentUser, message: string) => void;
  onNavigate: (view: AppView) => void;
  initialMode?: 'login' | 'signup';
}

export const AuthView: React.FC<AuthViewProps> = ({
  onAuthenticated,
  onNavigate,
  initialMode = 'login',
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>(initialMode);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [showSignupPwd, setShowSignupPwd] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [showForgotNote, setShowForgotNote] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Signup state
  const [fullName, setFullName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [academicProgram, setAcademicProgram] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cleanEmail = studentEmail.trim().toLowerCase();
  const isValidCentennialEmail =
    cleanEmail.endsWith('@my.centennialcollege.ca') ||
    cleanEmail.endsWith('@centennialcollege.ca');

  const hasMinLength = signupPassword.length >= 6;
  const hasNumberOrSymbol = /[\d!@#$%^&*(),.?":{}|<>]/.test(signupPassword);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const email = loginEmail.trim().toLowerCase();
    if (
      !email.endsWith('@my.centennialcollege.ca') &&
      !email.endsWith('@centennialcollege.ca')
    ) {
      setLoginError(
        'Please sign in with an authorized @my.centennialcollege.ca or @centennialcollege.ca email.'
      );
      return;
    }
    if (!loginPassword) {
      setLoginError('Please enter your ColtCart portal password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { user } = await apiLogin(email, loginPassword);
      onAuthenticated(user, `Welcome back, ${user.fullName}! myCentennial session active.`);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');

    if (!fullName.trim()) {
      setSignupError('Please enter your full legal name matching your Centennial ONE Card.');
      return;
    }
    if (!isValidCentennialEmail) {
      setSignupError(
        'Registration is strictly limited to @my.centennialcollege.ca or @centennialcollege.ca emails.'
      );
      return;
    }
    if (!academicProgram) {
      setSignupError('Please select your enrolled academic program.');
      return;
    }
    if (!hasMinLength) {
      setSignupError('Password must be at least 6 characters long.');
      return;
    }

    const progObj = ACADEMIC_PROGRAMS.find((p) => p.value === academicProgram);

    setIsSubmitting(true);
    try {
      const { user } = await apiRegister({
        name: fullName.trim(),
        email: cleanEmail,
        password: signupPassword,
        program: progObj?.label || academicProgram,
      });
      onAuthenticated(user, `Account created! Welcome to ColtCart, ${user.fullName}.`);
    } catch (err) {
      setSignupError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    setLoginError('');
    setSignupError('');
    setIsSubmitting(true);
    try {
      const { user } = await apiLogin('alex.seed@my.centennialcollege.ca', 'password123');
      onAuthenticated(user, `Signed in as ${user.fullName} (Seeded Demo Student).`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? `${err.message} (Run "npm run seed" in backend/ to create demo accounts.)`
          : 'Demo login failed. Run "npm run seed" in backend/.';
      if (authTab === 'signup') setSignupError(msg);
      else setLoginError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col justify-center py-6 lg:py-10 px-4">
      <div className="w-full max-w-7xl mx-auto">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleQuickDemoLogin}
            className="text-xs font-bold text-verified-teal hover:underline cursor-pointer disabled:opacity-50"
          >
            Instant Demo Student Sign-In (Alex Chen) →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Showcase Column: Campus Community & Trust Pillar */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-primary text-on-primary p-6 sm:p-8 relative overflow-hidden shadow-xl min-h-[520px]">
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-secondary opacity-20 blur-3xl pointer-events-none" />
            <div className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-verified-teal opacity-25 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-primary shadow-sm">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-display text-2xl tracking-tight font-extrabold text-on-primary block leading-none">
                      ColtCart
                    </span>
                    <span className="text-[11px] text-on-primary-container tracking-wider uppercase font-semibold">
                      Centennial Student Marketplace
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full bg-surface/10 text-tertiary-fixed text-xs font-semibold backdrop-blur-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Live Hub
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-secondary-container/20 text-secondary-fixed text-xs font-semibold">
                  <UserCheck className="w-3.5 h-3.5" />
                  Exclusive to Verified Colts
                </div>
                <h1
                  className="font-display text-3xl lg:text-[40px] lg:leading-[46px] font-extrabold text-white tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Buy, sell, rent &amp; trade safely on campus.
                </h1>
                <p className="text-base text-on-primary-container leading-relaxed">
                  Eliminate shipping fees and Craigslist scams. Connect with peers across all 5
                  Centennial campuses with authenticated institutional credentials.
                </p>
              </div>
            </div>

            <div className="relative z-10 my-6 space-y-3">
              <div className="p-4 rounded-xl bg-surface/10 backdrop-blur-md border border-white/10">
                <div className="text-xs font-bold text-secondary-fixed uppercase tracking-wider mb-1">
                  5 Verified Exchange Hubs
                </div>
                <p className="text-xs text-inverse-primary/90 leading-relaxed">
                  Progress · Morningside · Ashtonbee · Story Arts Centre · Downsview Aerospace
                </p>
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-end">
              <div className="text-right">
                <div className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary-container/20 text-secondary-fixed mb-1">
                  <Tag className="w-3 h-3" /> 0% Fee • Always Free for Students
                </div>
                <span className="block text-xs text-on-primary-container">
                  Textbooks, Lab Kits &amp; Gear
                </span>
              </div>
            </div>
          </div>

          {/* Right Interaction Column: Authentication Card */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="bg-surface-container-lowest rounded-xl shadow-lg p-5 sm:p-6 lg:p-8">
              <div className="flex flex-col gap-4 pb-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle text-verified-teal text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    Verified Centennial Students Only - Anti-Scam Protected
                  </span>
                </div>

                {/* Auth Mode Toggle */}
                <div className="grid grid-cols-2 p-1 bg-surface-container rounded-lg gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      setLoginError('');
                    }}
                    className={`py-2.5 px-4 text-center rounded text-sm font-semibold transition-all cursor-pointer ${
                      authTab === 'login'
                        ? 'bg-surface-container-lowest text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('signup');
                      setSignupError('');
                    }}
                    className={`py-2.5 px-4 text-center rounded text-sm font-semibold transition-all cursor-pointer ${
                      authTab === 'signup'
                        ? 'bg-surface-container-lowest text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Create Student Account
                  </button>
                </div>
              </div>

              <div className="relative flex py-2 items-center mb-4">
                <div className="flex-grow border-t border-surface-container-high" />
              </div>

              {authTab === 'signup' ? (
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  {signupError && (
                    <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                      {signupError}
                    </div>
                  )}

                  {/* Full Name Field */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fullName"
                      className="block text-sm text-on-surface font-semibold"
                    >
                      Full Legal Name <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <BadgeCheck className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        onBlur={() => setFullName((v) => v.trim())}
                        placeholder="e.g. Alex Henderson"
                        className="w-full h-11 pl-11 pr-4 rounded bg-surface-subtle focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container text-on-surface placeholder-outline text-sm transition-all outline-none"
                      />
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      Matches your Centennial ONE Card for physical safe handoffs.
                    </p>
                  </div>

                  {/* Centennial College Student Email */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="studentEmail"
                        className="block text-sm text-on-surface font-semibold"
                      >
                        Centennial Student Email <span className="text-error">*</span>
                      </label>
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-semibold transition-colors ${
                          isValidCentennialEmail
                            ? 'bg-verified-teal text-white'
                            : cleanEmail.length > 5
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-surface-container text-outline'
                        }`}
                      >
                        {isValidCentennialEmail
                          ? 'Verified Domain'
                          : cleanEmail.length > 5
                          ? 'Must be @my.centennialcollege.ca'
                          : '@my.centennialcollege.ca required'}
                      </span>
                    </div>
                    <div className="relative">
                      <AtSign className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                      <input
                        id="studentEmail"
                        type="email"
                        required
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        placeholder="student@my.centennialcollege.ca"
                        className="w-full h-11 pl-11 pr-10 rounded bg-surface-subtle focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container text-on-surface placeholder-outline text-sm transition-all outline-none"
                      />
                      {isValidCentennialEmail && (
                        <CheckCircle2 className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-verified-teal" />
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      Only{' '}
                      <span className="font-semibold text-primary">@my.centennialcollege.ca</span>{' '}
                      or <span className="font-semibold text-primary">@centennialcollege.ca</span>{' '}
                      permitted for security.
                    </p>
                  </div>

                  {/* Academic Program */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="academicProgram"
                      className="block text-sm text-on-surface font-semibold"
                    >
                      Academic Program / Department <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <FileText className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                      <select
                        id="academicProgram"
                        required
                        value={academicProgram}
                        onChange={(e) => setAcademicProgram(e.target.value)}
                        className="w-full h-11 pl-11 pr-8 rounded bg-surface-subtle focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container text-on-surface text-sm transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="" disabled>
                          Select your school or enrolled diploma
                        </option>
                        {ACADEMIC_PROGRAMS.map((prog) => (
                          <option key={prog.value} value={prog.value}>
                            {prog.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      Assists with textbook recommendations and peer course sync.
                    </p>
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="signupPassword"
                      className="block text-sm text-on-surface font-semibold"
                    >
                      Create Secure Password <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                      <input
                        id="signupPassword"
                        type={showSignupPwd ? 'text' : 'password'}
                        required
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full h-11 pl-11 pr-11 rounded bg-surface-subtle focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container text-on-surface placeholder-outline text-sm transition-all outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Toggle password view"
                        onClick={() => setShowSignupPwd((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface cursor-pointer"
                      >
                        {showSignupPwd ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div
                        className={`flex items-center gap-1.5 text-xs ${
                          hasMinLength ? 'text-verified-teal font-medium' : 'text-outline'
                        }`}
                      >
                        {hasMinLength ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                        Minimum 6 characters
                      </div>
                      <div
                        className={`flex items-center gap-1.5 text-xs ${
                          hasNumberOrSymbol ? 'text-verified-teal font-medium' : 'text-outline'
                        }`}
                      >
                        {hasNumberOrSymbol ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                        Includes number or symbol
                      </div>
                    </div>
                  </div>

                  {/* Assigned Role */}
                  <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-verified-teal/10 text-verified-teal flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-xs text-on-surface font-bold block">
                          Assigned Role
                        </span>
                        <span className="text-xs text-on-surface-variant">
                          Institutional Student Peer (Verified)
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-verified-teal text-white">
                      Student Tier
                    </span>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-11 flex items-center justify-center gap-2 rounded bg-primary hover:bg-primary-container text-white text-sm font-bold shadow-md transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
                    >
                      <span>{isSubmitting ? 'Creating Account...' : 'Create ColtCart Account'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {loginError && (
                    <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                      {loginError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="loginEmail"
                      className="block text-sm text-on-surface font-semibold"
                    >
                      Centennial Student Email
                    </label>
                    <div className="relative">
                      <AtSign className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                      <input
                        id="loginEmail"
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="student@my.centennialcollege.ca"
                        className="w-full h-11 pl-11 pr-4 rounded bg-surface-subtle focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container text-on-surface placeholder-outline text-sm transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="loginPassword"
                        className="block text-sm text-on-surface font-semibold"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowForgotNote((prev) => !prev)}
                        className="text-xs text-primary hover:underline font-medium cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                      <input
                        id="loginPassword"
                        type={showLoginPwd ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your ColtCart password"
                        className="w-full h-11 pl-11 pr-11 rounded bg-surface-subtle focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container text-on-surface placeholder-outline text-sm transition-all outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Toggle password view"
                        onClick={() => setShowLoginPwd((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface cursor-pointer"
                      >
                        {showLoginPwd ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {showForgotNote && (
                      <div className="p-2.5 rounded-lg bg-surface-container-low text-xs text-on-surface-variant">
                        Password resets are verified through your{' '}
                        <span className="font-semibold text-primary">myCentennial</span> inbox.
                        Enter your student email above or use Instant Demo Sign-In.
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberDevice}
                        onChange={(e) => setRememberDevice(e.target.checked)}
                        className="w-4 h-4 rounded accent-primary"
                      />
                      <span className="text-xs text-on-surface-variant">Remember my device</span>
                    </label>
                  </div>

                  <div className="pt-2 space-y-2.5">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-11 flex items-center justify-center gap-2 rounded bg-primary hover:bg-primary-container text-white text-sm font-bold shadow-md transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
                    >
                      <span>{isSubmitting ? 'Signing In...' : 'Access ColtCart Portal'}</span>
                      <LogIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleQuickDemoLogin}
                      className="w-full h-10 flex items-center justify-center gap-2 rounded bg-surface-container-low hover:bg-surface-container text-primary text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      Continue as Demo Student (alex.seed@my.centennialcollege.ca)
                    </button>
                  </div>
                </form>
              )}

              {/* Terms & Anti-Scam Assurance Footer */}
              <div className="mt-6 pt-4 border-t border-surface-container text-center">
                <p className="text-xs text-outline leading-relaxed">
                  By authenticating, you agree to the{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('how-it-works')}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    Centennial Student Code of Conduct
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('safe-zones')}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    ColtCart Safe Meetup Terms
                  </button>
                  . Accounts violating verified student rules will face immediate disciplinary
                  reporting to Centennial Student Association (CCSAI).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
