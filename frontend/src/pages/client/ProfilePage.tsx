import React, { useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    companyName: user?.companyName || '',
    gstin: user?.gstin || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profile);
      await refreshUser();
      showToast('Profile updated successfully.');
    } catch {
      showToast('Failed to update profile.', 'error');
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update password.';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">My Profile</h1>

      <form
        onSubmit={handleProfileSave}
        className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4"
      >
        <h2 className="text-lg font-bold border-b border-slate-200 pb-2">Account Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              required
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-sm font-medium mb-1">
              Phone
            </label>
            <input
              id="prof-phone"
              required
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-company" className="block text-sm font-medium mb-1">
              Company Name
            </label>
            <input
              id="prof-company"
              value={profile.companyName}
              onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-gstin" className="block text-sm font-medium mb-1">
              GSTIN
            </label>
            <input
              id="prof-gstin"
              value={profile.gstin}
              onChange={(e) => setProfile({ ...profile, gstin: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-[#142B4A] hover:bg-[#243F63] text-white text-sm font-semibold"
        >
          Save Profile
        </button>
      </form>

      <form
        onSubmit={handlePasswordSave}
        className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4"
      >
        <h2 className="text-lg font-bold border-b border-slate-200 pb-2">Change Password</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cur-pass" className="block text-sm font-medium mb-1">
              Current Password
            </label>
            <input
              id="cur-pass"
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-pass" className="block text-sm font-medium mb-1">
              New Password (min 8 chars)
            </label>
            <input
              id="new-pass"
              type="password"
              required
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-[#243F63] hover:bg-[#142B4A] text-white text-sm font-semibold"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
