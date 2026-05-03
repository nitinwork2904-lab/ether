/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from './components/AuthProvider';
import { auth, signUpWithEmail, loginWithEmail, resetPassword } from './lib/firebase';
import { ExpenseService } from './lib/expenseService';
import { Expense } from './types';
import Background3D from './components/Background3D';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { StatsOverview } from './components/StatsOverview';
import { GlassCard } from './components/GlassCard';
import { LogOut, LayoutGrid, ListChecks, PlusCircle, ShieldCheck, Eye, EyeOff, ArrowLeft, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, loading } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [view, setView] = useState<'dashboard' | 'list'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Phone Auth State
  const [authMode, setAuthMode] = useState<'phone' | 'otp' | 'name' | 'none' | 'contact'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const recaptchaRef = useRef<HTMLDivElement>(null);

  const countryCodes = [
    { code: '+1', name: 'USA/Canada' },
    { code: '+7', name: 'Russia' },
    { code: '+20', name: 'Egypt' },
    { code: '+27', name: 'South Africa' },
    { code: '+30', name: 'Greece' },
    { code: '+31', name: 'Netherlands' },
    { code: '+32', name: 'Belgium' },
    { code: '+33', name: 'France' },
    { code: '+34', name: 'Spain' },
    { code: '+36', name: 'Hungary' },
    { code: '+39', name: 'Italy' },
    { code: '+40', name: 'Romania' },
    { code: '+41', name: 'Switzerland' },
    { code: '+43', name: 'Austria' },
    { code: '+44', name: 'UK' },
    { code: '+45', name: 'Denmark' },
    { code: '+46', name: 'Sweden' },
    { code: '+47', name: 'Norway' },
    { code: '+48', name: 'Poland' },
    { code: '+49', name: 'Germany' },
    { code: '+51', name: 'Peru' },
    { code: '+52', name: 'Mexico' },
    { code: '+54', name: 'Argentina' },
    { code: '+55', name: 'Brazil' },
    { code: '+56', name: 'Chile' },
    { code: '+57', name: 'Colombia' },
    { code: '+58', name: 'Venezuela' },
    { code: '+60', name: 'Malaysia' },
    { code: '+61', name: 'Australia' },
    { code: '+62', name: 'Indonesia' },
    { code: '+63', name: 'Philippines' },
    { code: '+64', name: 'New Zealand' },
    { code: '+65', name: 'Singapore' },
    { code: '+66', name: 'Thailand' },
    { code: '+81', name: 'Japan' },
    { code: '+82', name: 'South Korea' },
    { code: '+84', name: 'Vietnam' },
    { code: '+86', name: 'China' },
    { code: '+90', name: 'Turkey' },
    { code: '+91', name: 'India' },
    { code: '+92', name: 'Pakistan' },
    { code: '+93', name: 'Afghanistan' },
    { code: '+94', name: 'Sri Lanka' },
    { code: '+95', name: 'Myanmar' },
    { code: '+98', name: 'Iran' },
    { code: '+212', name: 'Morocco' },
    { code: '+213', name: 'Algeria' },
    { code: '+216', name: 'Tunisia' },
    { code: '+218', name: 'Libya' },
    { code: '+220', name: 'Gambia' },
    { code: '+221', name: 'Senegal' },
    { code: '+233', name: 'Ghana' },
    { code: '+234', name: 'Nigeria' },
    { code: '+254', name: 'Kenya' },
    { code: '+255', name: 'Tanzania' },
    { code: '+256', name: 'Uganda' },
    { code: '+260', name: 'Zambia' },
    { code: '+263', name: 'Zimbabwe' },
    { code: '+351', name: 'Portugal' },
    { code: '+353', name: 'Ireland' },
    { code: '+358', name: 'Finland' },
    { code: '+370', name: 'Lithuania' },
    { code: '+371', name: 'Latvia' },
    { code: '+372', name: 'Estonia' },
    { code: '+380', name: 'Ukraine' },
    { code: '+381', name: 'Serbia' },
    { code: '+385', name: 'Croatia' },
    { code: '+386', name: 'Slovenia' },
    { code: '+387', name: 'Bosnia' },
    { code: '+389', name: 'Macedonia' },
    { code: '+420', name: 'Czech Republic' },
    { code: '+421', name: 'Slovakia' },
    { code: '+502', name: 'Guatemala' },
    { code: '+503', name: 'El Salvador' },
    { code: '+504', name: 'Honduras' },
    { code: '+505', name: 'Nicaragua' },
    { code: '+506', name: 'Costa Rica' },
    { code: '+507', name: 'Panama' },
    { code: '+593', name: 'Ecuador' },
    { code: '+595', name: 'Paraguay' },
    { code: '+598', name: 'Uruguay' },
    { code: '+852', name: 'Hong Kong' },
    { code: '+853', name: 'Macau' },
    { code: '+855', name: 'Cambodia' },
    { code: '+856', name: 'Laos' },
    { code: '+880', name: 'Bangladesh' },
    { code: '+886', name: 'Taiwan' },
    { code: '+960', name: 'Maldives' },
    { code: '+961', name: 'Lebanon' },
    { code: '+962', name: 'Jordan' },
    { code: '+963', name: 'Syria' },
    { code: '+964', name: 'Iraq' },
    { code: '+965', name: 'Kuwait' },
    { code: '+966', name: 'Saudi Arabia' },
    { code: '+967', name: 'Yemen' },
    { code: '+968', name: 'Oman' },
    { code: '+971', name: 'UAE' },
    { code: '+972', name: 'Israel' },
    { code: '+973', name: 'Bahrain' },
    { code: '+974', name: 'Qatar' },
    { code: '+975', name: 'Bhutan' },
    { code: '+976', name: 'Mongolia' },
    { code: '+977', name: 'Nepal' },
    { code: '+992', name: 'Tajikistan' },
    { code: '+993', name: 'Turkmenistan' },
    { code: '+994', name: 'Azerbaijan' },
    { code: '+995', name: 'Georgia' },
    { code: '+996', name: 'Kyrgyzstan' },
    { code: '+998', name: 'Uzbekistan' }
  ];

  useEffect(() => {
    if (user) {
      const unsubscribe = ExpenseService.subscribeToExpenses(user.uid, (data) => {
        setExpenses(data);
      });
      return () => unsubscribe();
    } else {
      setExpenses([]);
    }
  }, [user]);

  // Handle reCAPTCHA setup
  useEffect(() => {
    if (!user && authMode === 'phone' && recaptchaRef.current) {
      import('./lib/firebase').then(({ setupRecaptcha }) => {
        setupRecaptcha(recaptchaRef.current!).catch(err => {
          console.error("Recaptcha setup failed", err);
          setAuthError("Failed to initialize security verification.");
        });
      });
    }
  }, [user, authMode]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    setSuccessMessage('');
    try {
      const fullPhoneNumber = `${countryCode}${phoneNumber}`;
      const { loginWithPhone } = await import('./lib/firebase');
      if (!recaptchaRef.current) throw new Error("Verification container missing.");
      await loginWithPhone(fullPhoneNumber, recaptchaRef.current);
      setAuthMode('otp');
      setSuccessMessage('Verification code sent to your phone.');
    } catch (err: any) {
      console.error("Phone auth error:", err);
      setAuthError(err.message || 'Failed to send verification code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const { verifyCode } = await import('./lib/firebase');
      const result = await verifyCode(otp);
      if (!result.user.displayName) {
        setAuthMode('name');
      }
    } catch (err: any) {
      console.error("OTP verification error:", err);
      setAuthError(err.message || 'Invalid or expired verification code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAuthLoading(true);
    try {
      const { updateProfile } = await import('firebase/auth');
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: name });
        window.location.reload(); // Quickest way to refresh AuthProvider's user object
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    // Reset all auth state
    setAuthMode('phone');
    setPhoneNumber('');
    setOtp('');
    setName('');
    setAuthError('');
    setSuccessMessage('');
    setAuthLoading(false);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#020617] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-blue-500 rounded-full mb-4 blur-xl opacity-50" />
          <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest">Initializing Neural Link...</p>
        </div>
      </div>
    );
  }

  if (!user || (user && !user.displayName)) {
    return (
      <div className="h-screen w-screen bg-[#020617] text-slate-100 font-sans overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div 
            key="login-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative h-screen w-screen flex flex-col items-center justify-center p-6"
          >
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#3b82f6_0%,transparent_50%)] blur-[120px]" />
            </div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="z-10 text-center w-full max-w-md"
            >
              <div className="mb-6 inline-flex items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm">
                <ShieldCheck className="w-10 h-10 text-blue-400" />
              </div>
              <h1 className="text-5xl font-black text-white mb-2 tracking-tighter uppercase italic">Ether</h1>
              <p className="text-zinc-400 mb-8 text-sm font-light tracking-wide uppercase">Secure 3D Expense Ecosystem</p>
              
              <GlassCard className="text-left mb-6 relative overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.form key={authMode} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={authMode === 'phone' ? handlePhoneSubmit : authMode === 'otp' ? handleOtpSubmit : handleNameSubmit} className="space-y-4">
                    <h2 className="text-xl font-bold text-white mb-4">
                      {authMode === 'phone' ? 'Phone Verification' : authMode === 'otp' ? 'Verify OTP' : authMode === 'contact' ? 'Request Account' : 'Complete Your Profile'}
                    </h2>
                    {authError && <p className="text-red-400 text-xs bg-red-400/10 p-2 rounded border border-red-400/20">{authError}</p>}
                    
                    {authMode === 'phone' && (
                      <div className="space-y-4">
                        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg mb-2">
                          <p className="text-[10px] text-amber-200/70 leading-relaxed text-center font-medium">
                            DISCLAIMER: If you have an account given by the team, then only use phone verification. If you don't have authorization from the team, then use the "Need an account?" button.
                          </p>
                        </div>
                        <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none focus:ring-1 focus:ring-blue-500">
                          {countryCodes.map((c) => (<option key={c.code + c.name} value={c.code} className="bg-[#020617] text-white">{c.name} ({c.code})</option>))}
                        </select>
                        <input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Phone Number" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none" required />
                        <div ref={recaptchaRef}></div>
                        <button disabled={authLoading} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all disabled:opacity-50">
                          {authLoading ? 'Processing...' : 'Continue'}
                        </button>
                        <button type="button" onClick={() => setAuthMode('contact')} className="w-full text-xs text-zinc-500 hover:text-white pt-2 text-center">Need an account?</button>
                      </div>
                    )}

                    {authMode === 'otp' && (
                      <div className="space-y-4">
                        <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Verification Code" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-center tracking-[1em] font-bold" maxLength={6} required />
                        <button disabled={authLoading} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all disabled:opacity-50">
                          {authLoading ? 'Processing...' : 'Continue'}
                        </button>
                        <button type="button" onClick={() => setAuthMode('phone')} className="w-full text-xs text-zinc-500 hover:text-white pt-2 text-center">Change phone number</button>
                      </div>
                    )}

                    {authMode === 'contact' && (
                      <div className="space-y-6 py-4">
                        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-4">
                          <p className="text-sm text-zinc-300 leading-relaxed text-center">
                            Contact us for your personal account activation and system access.
                          </p>
                          <div className="space-y-3">
                            <div className="flex flex-col items-center">
                              <span className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Phone</span>
                              <a href="tel:+916265614547" className="text-white font-mono font-bold hover:text-blue-400 transition-colors">+91 6265614547</a>
                            </div>
                            <div className="flex flex-col items-center">
                              <span className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Email</span>
                              <a href="mailto:nitin12345nkp@gmail.com" className="text-white font-mono font-bold hover:text-blue-400 transition-colors">nitin12345nkp@gmail.com</a>
                            </div>
                          </div>
                        </div>
                        <button type="button" onClick={() => setAuthMode('phone')} className="w-full py-3 bg-white/5 border border-white/10 text-white font-medium rounded-xl hover:bg-white/10 transition-all">Back to Login</button>
                      </div>
                    )}

                    {authMode === 'name' && (
                      <div className="space-y-4">
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white" required />
                        <button disabled={authLoading} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all disabled:opacity-50">
                          {authLoading ? 'Processing...' : 'Continue'}
                        </button>
                      </div>
                    )}
                  </motion.form>
                </AnimatePresence>
                </GlassCard>
              </motion.div>
            </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Background3D>
      <div className="max-w-6xl mx-auto px-6 py-24 pb-48">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-24 gap-8">
          <div>
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-3 mb-2"
            >
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_#3b82f6]" />
              <span className="text-blue-400 text-xs font-bold uppercase tracking-[0.3em]">System Active</span>
            </motion.div>
            <h1 className="text-5xl font-black text-white tracking-tighter">Dashboard</h1>
            <p className="text-zinc-500 mt-2 font-medium">Welcome back, <span className="text-zinc-300">{user.displayName || user.email?.split('@')[0] || 'User'}</span></p>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
              <button
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${view === 'dashboard' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <LayoutGrid className="w-4 h-4" />
                Analytics
              </button>
              <button
                onClick={() => setView('list')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${view === 'list' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <ListChecks className="w-4 h-4" />
                Ledger
              </button>
            </div>
            
            <button
               onClick={handleLogout}
               className="p-3 text-zinc-500 hover:text-white transition-colors bg-white/5 rounded-xl border border-white/10"
               title="Logout"
             >
               <LogOut className="w-5 h-5" />
             </button>
          </div>
        </header>

        <main className="relative">
          <AnimatePresence mode="wait">
            {view === 'dashboard' ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6 }}
                className="space-y-12"
              >
                <StatsOverview expenses={expenses} />
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-12 border-t border-white/5">
                  <div className="lg:col-span-1">
                    <h2 className="text-2xl font-bold text-white mb-4">Quick Entry</h2>
                    <ExpenseForm />
                  </div>
                  <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl font-bold text-white">Recent Activity</h2>
                      <button onClick={() => setView('list')} className="text-blue-400 text-sm font-medium hover:underline">View History</button>
                    </div>
                    <ExpenseList expenses={expenses.slice(0, 5)} />
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold text-white tracking-tight">Full Ledger</h2>
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
                  >
                    <PlusCircle className="w-5 h-5" />
                    New Entry
                  </button>
                </div>
                <ExpenseList expenses={expenses} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
        
        {/* Floating Modal for Add Expense in List View */}
        <AnimatePresence>
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-24">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAddModal(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative z-10 w-full max-w-lg"
              >
                <ExpenseForm onClose={() => setShowAddModal(false)} />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <footer className="mt-48 pt-12 border-t border-white/5 text-center">
          <p className="text-zinc-600 font-mono text-[10px] uppercase tracking-[0.4em] mb-4">Secure Neural Network Connection Established</p>
          <div className="flex items-center justify-center gap-6 opacity-30">
             <div className="h-0.5 w-12 bg-white/20" />
             <div className="w-2 h-2 rounded-full border border-white/50" />
             <div className="h-0.5 w-12 bg-white/20" />
          </div>
        </footer>
      </div>
    </Background3D>
  );
}
