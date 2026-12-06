import React, { useEffect, useState } from 'react';
import { Loader2, LogIn, MapPin, Plus, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Address } from '../types';
import { uid } from '../utils/format';

export const AccountPage: React.FC = () => {
  const {
    authReady,
    currentUser,
    signInWithGoogle,
    signOutFirebase,
    updateCustomerProfile,
  } = useStore();

  const [signingIn, setSigningIn] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [authError, setAuthError] = useState('');

  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrCountry, setAddrCountry] = useState('United States');

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name || '');
      setEditPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  if (!authReady) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-violet-600" />
        <p className="text-sm">Connecting to Firebase account...</p>
      </div>
    );
  }

  if (!currentUser) {
    const handleGoogleSignIn = async () => {
      setAuthError('');
      setSigningIn(true);
      const res = await signInWithGoogle();
      setSigningIn(false);
      if (!res.ok) {
        setAuthError(res.error || 'Google Sign-In failed.');
      }
    };

    return (
      <div className="max-w-md mx-auto px-4 py-14 animate-page-enter">
        <div className="p-7 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-sm space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 flex items-center justify-center mx-auto mb-3">
              <UserIcon className="w-6 h-6" />
            </div>
            <h1 className="font-display font-bold text-2xl">Sign in to Zenova Mart</h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Sign in with Google to save your profile, delivery addresses, wishlist, cart, and Cash on Delivery order history in Firebase Firestore.
            </p>
          </div>

          {authError && (
            <p className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded-lg">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="w-full py-3 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-[#262636]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Protected by Firebase Authentication</span>
          </div>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    await updateCustomerProfile({
      name: editName.trim() || currentUser.name,
      phone: editPhone.trim(),
    });
    setSavingProfile(false);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet.trim() || !addrCity.trim() || !addrPostal.trim()) return;
    const newAddr: Address = {
      id: uid('addr'),
      label: addrLabel.trim() || 'Address',
      fullName: currentUser.name,
      phone: currentUser.phone || '',
      street: addrStreet.trim(),
      city: addrCity.trim(),
      postalCode: addrPostal.trim(),
      country: addrCountry.trim(),
      isDefault: currentUser.addresses.length === 0,
    };
    await updateCustomerProfile({ addresses: [...currentUser.addresses, newAddr] });
    setAddrStreet('');
    setAddrCity('');
    setAddrPostal('');
    setShowAddrForm(false);
  };

  const setDefaultAddr = async (id: string) => {
    await updateCustomerProfile({
      addresses: currentUser.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    });
  };

  const deleteAddr = async (id: string) => {
    await updateCustomerProfile({
      addresses: currentUser.addresses.filter((a) => a.id !== id),
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-page-enter space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">{currentUser.name}</h1>
          <p className="text-sm text-slate-500">{currentUser.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#/orders"
            className="px-4 py-2 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 text-xs font-semibold"
          >
            My Orders
          </a>
          <button
            type="button"
            onClick={() => void signOutFirebase()}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] h-fit">
          <h2 className="font-display font-semibold text-lg mb-4">Profile Information</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Phone Number</label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold"
            >
              {savingProfile ? 'Saving...' : 'Save to Firebase'}
            </button>
          </form>
        </div>

        <div className="md:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg">Saved Addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#1C1C28] text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Address</span>
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={handleAddAddress} className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Label (e.g. Home, Office)"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Country"
                  value={addrCountry}
                  onChange={(e) => setAddrCountry(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Street address"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  className="col-span-2 h-9 px-3 rounded-lg bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal code"
                  value={addrPostal}
                  onChange={(e) => setAddrPostal(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-violet-700 text-white text-xs font-semibold"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          {currentUser.addresses.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {currentUser.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-[#262636] flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-violet-600 mt-1 shrink-0" />
                    <div className="text-sm">
                      <p className="font-semibold">
                        {addr.label}
                        {addr.isDefault && (
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 ms-2">
                            · Default
                          </span>
                        )}
                      </p>
                      <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">
                        {addr.street}, {addr.city} {addr.postalCode}, {addr.country}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => void setDefaultAddr(addr.id)}
                        className="text-xs text-violet-700 dark:text-violet-400 hover:underline"
                      >
                        Set default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteAddr(addr.id)}
                      aria-label="Delete address"
                      className="p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
