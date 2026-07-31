import React, { useState } from 'react';
import { Save, Bell, Shield, Key } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile } from 'firebase/auth';
import { auth } from '../firebase';

export default function Settings() {
  const { currentUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [companyName, setCompanyName] = useState('RetailAI Corp');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser) {
      try {
        await updateProfile(currentUser, { displayName });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } catch (error) {
        console.error("Error updating profile", error);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#2c241b] tracking-tight">Settings</h1>
        <p className="text-[#6b5b4b] mt-1 font-light">Manage your account preferences and application settings.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#e6d5c3] overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="w-full md:w-64 bg-[#f4ebe1] border-r border-[#e6d5c3] p-6">
            <nav className="space-y-2">
              <button className="w-full flex items-center gap-3 px-4 py-2.5 bg-[#8b5a2b]/10 text-[#8b5a2b] rounded-xl font-medium transition-colors">
                <Shield size={18} />
                Account
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-[#6b5b4b] hover:bg-[#e6d5c3]/50 rounded-xl font-medium transition-colors">
                <Bell size={18} />
                Notifications
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-[#6b5b4b] hover:bg-[#e6d5c3]/50 rounded-xl font-medium transition-colors">
                <Key size={18} />
                Security
              </button>
            </nav>
          </div>
          
          <div className="flex-1 p-8">
            <h2 className="text-xl font-serif font-bold text-[#2c241b] mb-6">Profile Information</h2>
            
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-[#6b5b4b] mb-2">Full Name</label>
                  <input 
                    type="text" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full border border-[#e6d5c3] rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#6b5b4b] mb-2">Email Address</label>
                  <input 
                    type="email" 
                    value={currentUser?.email || ''}
                    disabled
                    className="w-full border border-[#e6d5c3] bg-[#f4ebe1] rounded-xl p-3 text-sm text-[#6b5b4b] outline-none cursor-not-allowed" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#6b5b4b] mb-2">Company Name</label>
                <input 
                  type="text" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full border border-[#e6d5c3] rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" 
                />
              </div>

              <div className="pt-6 border-t border-[#e6d5c3] flex justify-end items-center gap-4">
                {saved && <span className="text-emerald-600 text-sm font-medium">Settings saved successfully!</span>}
                <button 
                  type="submit"
                  className="bg-[#2c241b] hover:bg-[#4a3b2c] text-[#fcfbf9] px-6 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm shadow-[#2c241b]/20 flex items-center gap-2"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
