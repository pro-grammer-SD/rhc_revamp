import React, { useState, useEffect } from 'react';
import { ShieldAlert, LogOut, Save, Trash, UserCog } from 'lucide-react';
import { sendAdminOTP, verifyAdminOTP, fetchPlayers, updatePlayer, deletePlayer, createPlayer } from '../services/dataService';
import { Player } from '../types';
import { GlassCard, GlassButton, GlassInput, PageTitle, Skeleton } from './ui/GlassComponents';

const Admin = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Auth State
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [authError, setAuthError] = useState('');

  // Dashboard State
  const [players, setPlayers] = useState<Player[]>([]);
  const [editAbv, setEditAbv] = useState('');
  const [editElo, setEditElo] = useState(0);
  const [isNew, setIsNew] = useState(false);
  const [originalAbv, setOriginalAbv] = useState('');

  useEffect(() => {
    // Check cookie
    const session = document.cookie.split('; ').find(row => row.trim().startsWith('hc_admin_session='));
    if (session) {
      setIsAdmin(true);
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    const data = await fetchPlayers();
    setPlayers(data);
    setLoading(false);
  };

  const handleSendOTP = async () => {
    if (email !== 'geniussantu1983@gmail.com') {
      setAuthError('Unauthorized email address.');
      return;
    }
    try {
      setAuthError('');
      await sendAdminOTP(email);
      setStep('otp');
    } catch (e) {
      setAuthError("Failed to send OTP. Ensure email is correct.");
    }
  };

  const handleVerifyOTP = async () => {
    try {
      setAuthError('');
      const valid = await verifyAdminOTP(email, otp);
      if (valid) {
        // secure; samesite=strict best effort for client-side
        document.cookie = "hc_admin_session=true; max-age=86400; path=/; SameSite=Strict; Secure";
        setIsAdmin(true);
        loadDashboard();
      } else {
        setAuthError("Invalid OTP.");
      }
    } catch (e) {
      setAuthError("Verification failed.");
    }
  };

  const handleLogout = () => {
    document.cookie = "hc_admin_session=; max-age=0; path=/; SameSite=Strict; Secure";
    setIsAdmin(false);
    setStep('email');
    setEmail('');
    setOtp('');
  };

  const handleSavePlayer = async () => {
    try {
      if (isNew) {
        await createPlayer(editAbv, editElo);
      } else {
        await updatePlayer(originalAbv, editAbv, editElo);
      }
      setEditAbv('');
      setEditElo(0);
      setIsNew(false);
      loadDashboard();
    } catch (e) {
      alert("Operation failed");
    }
  };

  const handleDelete = async (abv: string) => {
    if (confirm(`Delete ${abv}? This cannot be undone.`)) {
      await deletePlayer(abv);
      loadDashboard();
    }
  };

  const startEdit = (p: Player) => {
    setEditAbv(p.abv);
    setOriginalAbv(p.abv);
    setEditElo(p.elo);
    setIsNew(false);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
         <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 mb-6">
              <Skeleton className="w-10 h-10" />
              <Skeleton className="w-48 h-8" />
            </div>
         </div>
         <div className="grid lg:grid-cols-3 gap-6">
            <Skeleton className="h-64" />
            <div className="lg:col-span-2 space-y-2">
               {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
         </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto pt-20 animate-fade-in">
        <GlassCard className="text-center">
          <ShieldAlert className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-6">Admin Access</h2>
          
          {step === 'email' ? (
            <div className="space-y-4">
              <GlassInput 
                placeholder="Admin Email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
              />
              <GlassButton onClick={handleSendOTP} className="w-full">Send OTP</GlassButton>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-white/60">OTP sent to {email}</p>
              <GlassInput 
                placeholder="Enter OTP" 
                value={otp} 
                onChange={(e) => setOtp(e.target.value)} 
              />
              <GlassButton onClick={handleVerifyOTP} className="w-full">Verify</GlassButton>
              <button onClick={() => setStep('email')} className="text-xs text-white/40 hover:text-white">Back</button>
            </div>
          )}
          {authError && <p className="text-red-400 text-sm mt-4">{authError}</p>}
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <PageTitle title="Admin Dashboard" icon={UserCog} />
        <GlassButton variant="ghost" onClick={handleLogout} className="text-red-300">
          <LogOut size={16} /> Sign Out
        </GlassButton>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Editor */}
        <div className="lg:col-span-1">
          <GlassCard className="sticky top-6">
            <h3 className="font-bold text-lg mb-4">{isNew ? 'New Player' : 'Edit Player'}</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase text-white/50">Abbreviation</label>
                <GlassInput value={editAbv} onChange={e => setEditAbv(e.target.value)} />
              </div>
              <div>
                <label className="text-xs uppercase text-white/50">ELO</label>
                <GlassInput type="number" value={editElo} onChange={e => setEditElo(parseInt(e.target.value))} />
              </div>
              <div className="flex gap-2 pt-2">
                <GlassButton onClick={handleSavePlayer} className="flex-1">
                  <Save size={16} /> Save
                </GlassButton>
                {!isNew && (
                  <GlassButton variant="ghost" onClick={() => { setIsNew(true); setEditAbv(''); setEditElo(1000); }}>
                    Cancel
                  </GlassButton>
                )}
              </div>
              {!isNew && (
                  <GlassButton variant="ghost" onClick={() => { setIsNew(true); setEditAbv(''); setEditElo(1000); }} className="w-full text-xs">
                    Clear / New Player
                  </GlassButton>
              )}
            </div>
          </GlassCard>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-2 max-h-[70vh] overflow-y-auto custom-scrollbar pr-2">
          {players.map(p => (
            <div key={p.abv} className="bg-white/5 p-3 rounded-lg flex justify-between items-center border border-white/5 hover:border-white/20 transition-all">
              <div>
                <span className="font-bold mr-3">{p.abv}</span>
                <span className="font-mono text-emerald-400">{p.elo}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(p)} className="p-2 hover:bg-white/10 rounded text-blue-300">
                  <UserCog size={16} />
                </button>
                <button onClick={() => handleDelete(p.abv)} className="p-2 hover:bg-red-500/20 rounded text-red-400">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Admin;
