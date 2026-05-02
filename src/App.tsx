/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from './components/AuthProvider';
import { signInWithGoogle, auth, signUpWithEmail, loginWithEmail, resetPassword } from './lib/firebase';
import { ExpenseService } from './lib/expenseService';
import { Expense } from './types';
import Background3D from './components/Background3D';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { StatsOverview } from './components/StatsOverview';
import { GlassCard } from './components/GlassCard';
import { LogOut, LayoutGrid, ListChecks, PlusCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, loading } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [view, setView] = useState<'dashboard' | 'list'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Email Auth State
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'none'>('none');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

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

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSuccessMessage('');
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        if (!name.trim()) throw new Error('Full name is required for registration.');
        if (password.length < 6) throw { code: 'auth/weak-password' };
        await signUpWithEmail(email, password, name);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let message = "";
      const errorCode = err.code || "";
      const rawMessage = err.message || "";

      if (errorCode === 'auth/unauthorized-domain' || rawMessage.includes('auth/unauthorized-domain')) {
        message = "This domain is not authorized. Please add the application URL to your Firebase Console under Authentication > Settings > Authorized Domains.";
      } else if (errorCode === 'auth/operation-not-allowed' || rawMessage.includes('auth/operation-not-allowed')) {
        message = "Email/Password sign-in is not enabled. Please enable it in the Firebase Console.";
      } else if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found' || rawMessage.includes('auth/invalid-credential')) {
        message = authMode === 'signup' 
          ? "The provided credentials could not be used. Please ensure your email is correct."
          : "Invalid email or password. If you haven't registered yet, click 'Don't have an account?' below to Sign Up first.";
      } else if (errorCode === 'auth/email-already-in-use' || rawMessage.includes('auth/email-already-in-use')) {
        message = "This email is already registered. Please sign in instead.";
      } else if (errorCode === 'auth/weak-password' || rawMessage.includes('auth/weak-password')) {
        message = "Password is too weak. It must be at least 6 characters long.";
      } else if (errorCode === 'auth/invalid-email' || rawMessage.includes('auth/invalid-email')) {
        message = "Please enter a valid email address.";
      } else if (errorCode === 'auth/too-many-requests' || rawMessage.includes('auth/too-many-requests')) {
        message = "Too many attempts. Access has been temporarily disabled. Try again later.";
      } else {
        // Fallback for unknown errors, but try to make it readable
        message = rawMessage.replace('Firebase: ', '').replace('Error ', '');
      }
      
      setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setAuthError("Please enter your email address first.");
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    setSuccessMessage('');
    try {
      await resetPassword(email);
      setSuccessMessage("Password reset email sent! Please check your inbox.");
    } catch (err: any) {
      setAuthError(err.message.includes('user-not-found') ? "No account found with this email." : err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setAuthError('');
    setSuccessMessage('');
    setShowPassword(false);
    setAuthMode(authMode === 'signup' ? 'login' : 'signup');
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

  if (!user) {
    return (
      <div className="h-screen w-screen bg-[#020617] flex items-center justify-center overflow-hidden p-6">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#3b82f6_0%,transparent_50%)] blur-[120px]" />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="z-10 text-center w-full max-w-md"
        >
          <div className="mb-6 inline-flex items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm">
            <ShieldCheck className="w-10 h-10 text-blue-400" />
          </div>
          <h1 className="text-5xl font-black text-white mb-2 tracking-tighter">ETHER</h1>
          <p className="text-zinc-400 mb-8 text-sm font-light">
            Secure 3D Expense Ecosystem
          </p>
          
          <GlassCard className="text-left mb-6 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {authMode === 'none' ? (
                <motion.div 
                  key="none"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <button
                    disabled={authLoading}
                    onClick={() => signInWithGoogle()}
                    className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-blue-50 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {authLoading ? 'Redirecting...' : 'Continue with Google'}
                  </button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-transparent px-2 text-zinc-500 font-mono">Or</span></div>
                  </div>

                  <button 
                    onClick={() => setAuthMode('login')}
                    className="w-full py-3 bg-white/5 border border-white/10 text-white font-medium rounded-xl hover:bg-white/10 transition-all"
                  >
                    Sign in with Email
                  </button>
                </motion.div>
              ) : (
                <motion.form 
                  key="email-auth"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleEmailAuth}
                  className="space-y-4"
                >
                  <h2 className="text-xl font-bold text-white mb-4">
                    {authMode === 'signup' ? 'Create Account' : 'Welcome Back'}
                  </h2>

                  {authError && <p className="text-red-400 text-xs bg-red-400/10 p-2 rounded border border-red-400/20">{authError}</p>}
                  {successMessage && <p className="text-green-400 text-xs bg-green-400/10 p-2 rounded border border-green-400/20">{successMessage}</p>}

                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Full Name</label>
                      <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => { setName(e.target.value); setAuthError(''); }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none focus:ring-1 focus:ring-blue-500" 
                        required 
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Email Address</label>
                    <input 
                      type="email" 
                      value={email} 
                      onChange={(e) => { setEmail(e.target.value); setAuthError(''); }}
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none focus:ring-1 focus:ring-blue-500" 
                      required 
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        value={password} 
                        onChange={(e) => { setPassword(e.target.value); setAuthError(''); }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 pr-10 text-white outline-none focus:ring-1 focus:ring-blue-500" 
                        required 
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {authMode === 'login' && (
                      <div className="flex justify-end mt-1">
                        <button 
                          type="button" 
                          onClick={handleResetPassword}
                          className="text-[10px] text-blue-400 hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    )}
                  </div>

                  <button 
                    disabled={authLoading}
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all disabled:opacity-50"
                  >
                    {authLoading ? 'Processing...' : (authMode === 'signup' ? 'Sign Up' : 'Sign In')}
                  </button>

                  <div className="flex justify-between items-center text-xs text-zinc-500 pt-2">
                    <button type="button" onClick={toggleAuthMode} className="hover:text-white underline">
                      {authMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}
                    </button>
                    <button type="button" onClick={() => { setAuthError(''); setSuccessMessage(''); setShowPassword(false); setAuthMode('none'); }} className="hover:text-white">Go back</button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </GlassCard>
        </motion.div>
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
              onClick={() => auth.signOut()}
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
