import React, { useState, useEffect } from 'react';
import { X, Settings, Store, QrCode, Save, Check, ShieldCheck, Download, Ban, KeyRound, Eye, EyeOff, Lock } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, settings, onSaveSettings, initialTab = 'store' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [formData, setFormData] = useState({
    store_name: '',
    store_tagline: '',
    store_address: '',
    store_phone: '',
    upi_id: '',
    upi_name: '',
    gstin: '',
    receipt_footer_msg: '',
    currency_symbol: '₹'
  });

  const [blockStaff, setBlockStaff] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_manager_pin: '',
    confirm_manager_pin: '',
    new_cashier_pin: '',
    confirm_cashier_pin: ''
  });
  const [showPins, setShowPins] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingPins, setSavingPins] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'store');
      setPasswordForm({
        current_password: '',
        new_manager_pin: '',
        confirm_manager_pin: '',
        new_cashier_pin: '',
        confirm_cashier_pin: ''
      });
      setPasswordError('');
      setPasswordSuccess('');
      setShowPins(false);
      setSaved(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (settings) {
      setFormData({
        store_name: settings.store_name || 'Mani Devi General Store',
        store_tagline: settings.store_tagline || 'Daily Best Prices • Maximum Savings',
        store_address: settings.store_address || 'Shop No. 12, Main Market Road',
        store_phone: settings.store_phone || '+91 98765 43210',
        upi_id: settings.upi_id || 'manidevi@upi',
        upi_name: settings.upi_name || 'Mani Devi General Store',
        gstin: settings.gstin || '27AABCS1429B1ZB',
        receipt_footer_msg: settings.receipt_footer_msg || 'Thank You For Shopping With Us! Visit Again.',
        currency_symbol: settings.currency_symbol || '₹'
      });
      setBlockStaff(settings.block_staff_access === 'true');
    }
  }, [settings]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePinFieldChange = (field, value) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 6);
    setPasswordForm(prev => ({ ...prev, [field]: digitsOnly }));
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    const isChangingOwner = Boolean(passwordForm.new_manager_pin);
    const isChangingStaff = Boolean(passwordForm.new_cashier_pin);

    if (!isChangingOwner && !isChangingStaff) {
      // Allow toggling blockStaff even without changing PINs
      const res = await onSaveSettings({ block_staff_access: blockStaff ? 'true' : 'false' });
      if (res !== false) {
        setPasswordSuccess('Staff access setting updated.');
      }
      return;
    }

    if (!/^\d{6}$/.test(passwordForm.current_password)) {
      setPasswordError('Enter your current 6-digit Admin password to authorize changes.');
      return;
    }

    if (isChangingOwner) {
      if (!/^\d{6}$/.test(passwordForm.new_manager_pin)) {
        setPasswordError('New Admin password must be strictly 6 digits.');
        return;
      }
      if (passwordForm.new_manager_pin !== passwordForm.confirm_manager_pin) {
        setPasswordError('New Admin password and confirmation do not match.');
        return;
      }
    }

    if (isChangingStaff) {
      if (!/^\d{6}$/.test(passwordForm.new_cashier_pin)) {
        setPasswordError('New Staff password must be strictly 6 digits.');
        return;
      }
      if (passwordForm.new_cashier_pin !== passwordForm.confirm_cashier_pin) {
        setPasswordError('New Staff password and confirmation do not match.');
        return;
      }
    }

    if (isChangingOwner && isChangingStaff && passwordForm.new_manager_pin === passwordForm.new_cashier_pin) {
      setPasswordError('Admin password and Staff password cannot be the same 6 digits.');
      return;
    }

    setSavingPins(true);
    try {
      const res = await fetch('/api/auth/change-pins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: passwordForm.current_password,
          new_manager_pin: isChangingOwner ? passwordForm.new_manager_pin : undefined,
          new_cashier_pin: isChangingStaff ? passwordForm.new_cashier_pin : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || 'Failed to update passwords.');
        return;
      }

      // Also persist block_staff_access toggle cleanly
      await onSaveSettings({ block_staff_access: blockStaff ? 'true' : 'false' });

      setPasswordForm({
        current_password: '',
        new_manager_pin: '',
        confirm_manager_pin: '',
        new_cashier_pin: '',
        confirm_cashier_pin: ''
      });
      setPasswordSuccess(data.message || 'Passwords updated successfully.');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update passwords.');
    } finally {
      setSavingPins(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await onSaveSettings({
      ...formData,
      block_staff_access: blockStaff ? 'true' : 'false'
    });
    if (res !== false) {
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 900);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-emerald-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-yellow-300" />
            <h3 className="font-bold text-base">Admin Settings & Passwords</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 px-4 pt-2.5 border-b border-slate-200 flex space-x-2">
          <button
            type="button"
            onClick={() => setActiveTab('store')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl border-b-2 flex items-center space-x-1.5 transition ${
              activeTab === 'store'
                ? 'bg-white text-emerald-800 border-emerald-700'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Store & UPI</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('passwords')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl border-b-2 flex items-center space-x-1.5 transition ${
              activeTab === 'passwords'
                ? 'bg-white text-emerald-800 border-emerald-700'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Passwords & Access</span>
          </button>
        </div>

        {activeTab === 'store' ? (
        /* Store & UPI Form */
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto">
          
          {/* UPI Settings Banner */}
          <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl space-y-3">
            <div className="flex items-center space-x-2 text-emerald-800 font-bold uppercase tracking-wider text-[11px]">
              <QrCode className="w-4 h-4 text-emerald-700" />
              <span>UPI Dynamic QR Code Setup</span>
            </div>
            <p className="text-[11px] text-emerald-700">
              This UPI ID receives payments when customers scan the QR code at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Shop UPI ID (VPA) *</label>
                <input
                  type="text"
                  name="upi_id"
                  placeholder="e.g. shop@okaxis"
                  value={formData.upi_id}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payee Business Name *</label>
                <input
                  type="text"
                  name="upi_name"
                  placeholder="e.g. Mani Devi General Store"
                  value={formData.upi_name}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Store Details Section */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[11px] flex items-center space-x-1">
              <Store className="w-3.5 h-3.5" />
              <span>Store Profile (Printed on Bill)</span>
            </h4>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Store Name</label>
              <input
                type="text"
                name="store_name"
                value={formData.store_name}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Store Tagline / Slogan</label>
              <input
                type="text"
                name="store_tagline"
                value={formData.store_tagline}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  name="store_phone"
                  value={formData.store_phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">GSTIN (Optional)</label>
                <input
                  type="text"
                  name="gstin"
                  value={formData.gstin}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Store Address</label>
              <textarea
                name="store_address"
                rows="2"
                value={formData.store_address}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Receipt Footer Note</label>
              <input
                type="text"
                name="receipt_footer_msg"
                value={formData.receipt_footer_msg}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* 1-Click Database Backup */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800">1-Click SQLite DB Backup</span>
                <p className="text-[10px] text-slate-400">Download snapshot of all products, stock & bills</p>
              </div>
              <a
                href={`/api/backup/download?token=${localStorage.getItem('pos_auth_token') || ''}`}
                target="_blank"
                rel="noreferrer"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center space-x-1.5 shadow-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .db</span>
              </a>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saved}
              className={`px-5 py-2 rounded-xl text-white font-bold flex items-center space-x-1.5 shadow-sm transition ${
                saved ? 'bg-emerald-600' : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
        ) : (
        /* Admin-Only Role Passwords & Access Tab */
        <form onSubmit={handlePasswordSubmit} className="p-5 space-y-4 text-xs overflow-y-auto">
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
              <div>
                <span className="font-bold text-emerald-950 block">Admin-Only Password Manager</span>
                <span className="text-[11px] text-emerald-700">Only Admin can change Admin or Staff 6-digit PINs.</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPins(prev => !prev)}
              className="px-2.5 py-1 bg-white border border-emerald-300 rounded-lg text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 flex items-center space-x-1 shrink-0"
            >
              {showPins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPins ? 'Hide' : 'Show'}</span>
            </button>
          </div>

          {/* Current Admin Password Field */}
          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
            <label className="block font-bold text-amber-950 text-[11px] mb-1">
              Current Admin Password (6 Digits) *
            </label>
            <input
              type={showPins ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={6}
              value={passwordForm.current_password}
              onChange={(e) => handlePinFieldChange('current_password', e.target.value)}
              placeholder="Enter current 6-digit Admin PIN"
              className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg font-mono text-center tracking-widest text-base font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Change Admin Role Password */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Admin (Owner) Role PIN</span>
              </span>
              <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                Full Access
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                  New Admin PIN
                </label>
                <input
                  type={showPins ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  value={passwordForm.new_manager_pin}
                  onChange={(e) => handlePinFieldChange('new_manager_pin', e.target.value)}
                  placeholder="6 digits (leave blank to keep)"
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg font-mono text-center tracking-widest text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                  Confirm Admin PIN
                </label>
                <input
                  type={showPins ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  value={passwordForm.confirm_manager_pin}
                  onChange={(e) => handlePinFieldChange('confirm_manager_pin', e.target.value)}
                  placeholder="Re-enter 6 digits"
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg font-mono text-center tracking-widest text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Change Staff Role Password */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-slate-600" />
                <span>Staff Role PIN</span>
              </span>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                POS & Saved Bills Only
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                  New Staff PIN
                </label>
                <input
                  type={showPins ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  value={passwordForm.new_cashier_pin}
                  onChange={(e) => handlePinFieldChange('new_cashier_pin', e.target.value)}
                  placeholder="6 digits (leave blank to keep)"
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg font-mono text-center tracking-widest text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                  Confirm Staff PIN
                </label>
                <input
                  type={showPins ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  value={passwordForm.confirm_cashier_pin}
                  onChange={(e) => handlePinFieldChange('confirm_cashier_pin', e.target.value)}
                  placeholder="Re-enter 6 digits"
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg font-mono text-center tracking-widest text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* BLOCK ACCESS TO STAFF */}
          <div className={`p-3.5 rounded-xl border transition-all ${
            blockStaff
              ? 'bg-red-50/90 border-red-300 ring-1 ring-red-400/50'
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <Ban className={`w-4 h-4 ${blockStaff ? 'text-red-600' : 'text-slate-500'}`} />
                  <span className="font-bold text-xs text-slate-900">Block Access to Staff</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    blockStaff
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {blockStaff ? 'BLOCKED' : 'ALLOWED'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  When enabled, staff cannot log in. Only the 6-digit Admin PIN works.
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-3">
                <input
                  type="checkbox"
                  checked={blockStaff}
                  onChange={(e) => setBlockStaff(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>
          </div>

          {passwordError && (
            <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
              ⚠️ {passwordError}
            </p>
          )}

          {passwordSuccess && (
            <p className="text-xs font-bold text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
              ✅ {passwordSuccess}
            </p>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold transition"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={savingPins}
              className="px-5 py-2 rounded-xl text-white font-bold flex items-center space-x-1.5 shadow-sm transition bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              <span>{savingPins ? 'Updating...' : 'Update Passwords'}</span>
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
