'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Camera, Mail, Loader2 } from 'lucide-react';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<any>({ fullName: user?.name || '', email: user?.email || '', avatar: null, bio: '', isEmailVerified: false });
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>('/settings/profile');
      if (res.success && res.data) {
        setProfile(res.data);
        setFullName(res.data.fullName);
        setBio(res.data.bio);
      }
    } catch {
      // Silently handle errors
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/settings/profile', { fullName, bio });
      if (res.success) {
        toast.success('Profile updated successfully');
        await refreshProfile();
      } else {
        toast.error(res.error || 'Failed to save');
      }
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await api.post('/settings/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      } as any);
      if (res.success) {
        setProfile((p: any) => ({ ...p, avatar: res.data.avatar }));
        toast.success('Avatar updated');
      }
    } catch {
      toast.error('Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      const res = await api.post('/settings/profile/resend-verification');
      if (res.success) {
        toast.success('Verification email sent! Check your inbox.');
      }
    } catch {
      toast.error('Failed to send verification email');
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold text-foreground">Profile Details</h2>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Manage your personal information.
        </p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center
                          justify-center text-[20px] font-semibold text-indigo-600 overflow-hidden">
            {profile.avatar
              ? <img src={profile.avatar} className="w-full h-full object-cover" alt="" />
              : getInitials(profile.fullName)
            }
          </div>
          <label className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-indigo-600
                            flex items-center justify-center cursor-pointer hover:bg-indigo-500
                            transition-colors border-2 border-background">
            {uploading
              ? <Loader2 size={12} className="text-white animate-spin" />
              : <Camera size={12} className="text-white" />
            }
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>
        <div>
          <p className="text-[13px] font-medium text-foreground">{profile.fullName}</p>
          <p className="text-[12px] text-muted-foreground">JPG, PNG. Max 2MB.</p>
        </div>
      </div>

      {/* Form grid */}
      <div className="grid grid-cols-2 gap-5">
        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border
                       bg-background focus:outline-none focus:ring-1 focus:ring-indigo-500
                       focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Email Address
          </label>
          <input
            type="email"
            value={profile.email}
            disabled
            className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border
                       bg-muted/40 text-muted-foreground cursor-not-allowed"
          />
        </div>

        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Email Verified
          </label>
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-muted/40">
            {profile.emailVerified ? (
              <span className="text-[13px] text-green-600 font-medium flex items-center gap-1.5">
                Verified
              </span>
            ) : (
              <>
                <span className="text-[13px] text-amber-500 font-medium">No</span>
                <button
                  onClick={handleResendVerification}
                  className="text-[12px] text-indigo-500 hover:text-indigo-400 ml-auto
                             flex items-center gap-1"
                >
                  <Mail size={12} /> Resend verification
                </button>
              </>
            )}
          </div>
        </div>

        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Member Since
          </label>
          <input
            type="text"
            value={new Date(profile.memberSince).toLocaleDateString('en-US', {
              month: 'long', day: 'numeric', year: 'numeric',
            })}
            disabled
            className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border
                       bg-muted/40 text-muted-foreground cursor-not-allowed"
          />
        </div>
      </div>

      {/* Bio */}
      <div>
        <label className="text-[13px] font-medium text-foreground mb-1.5 block">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="Tell us about yourself..."
          rows={4}
          maxLength={300}
          className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border
                     bg-background focus:outline-none focus:ring-1 focus:ring-indigo-500
                     focus:border-indigo-500 resize-none placeholder:text-muted-foreground/50"
        />
        <p className="text-[11px] text-muted-foreground mt-1 text-right">{bio.length}/300</p>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-[13px] font-medium
                   hover:bg-indigo-500 disabled:opacity-50 transition-colors"
      >
        {saving ? 'Saving...' : 'Save Profile Changes'}
      </button>

      {/* Password change section */}
      <div className="pt-6 border-t border-border/50">
        <ChangePasswordSection />
      </div>
    </div>
  );
}

function ChangePasswordSection() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = async () => {
    if (next !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (next.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/settings/profile/password', {
        currentPassword: current,
        newPassword: next,
      });
      if (res.success) {
        toast.success('Password changed successfully');
        setCurrent(''); setNext(''); setConfirm('');
      } else {
        toast.error(res.error || 'Failed to change password');
      }
    } catch {
      toast.error('Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 max-w-md">
      <h3 className="text-[14px] font-semibold text-foreground">Change Password</h3>
      <input
        type="password" placeholder="Current password"
        value={current} onChange={e => setCurrent(e.target.value)}
        className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                   focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <input
        type="password" placeholder="New password (min 8 characters)"
        value={next} onChange={e => setNext(e.target.value)}
        className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                   focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <input
        type="password" placeholder="Confirm new password"
        value={confirm} onChange={e => setConfirm(e.target.value)}
        className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                   focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <button
        onClick={handleChange}
        disabled={saving || !current || !next || !confirm}
        className="px-4 py-2 rounded-lg bg-foreground text-background text-[13px] font-medium
                   hover:opacity-90 disabled:opacity-40 transition-opacity"
      >
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-4 w-32 bg-muted rounded" />
      <div className="h-3 w-48 bg-muted rounded" />
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-28 bg-muted rounded" />
          <div className="h-3 w-36 bg-muted rounded" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-5">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-10 w-full bg-muted rounded-lg" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <div className="h-3 w-12 bg-muted rounded" />
        <div className="h-20 w-full bg-muted rounded-lg" />
      </div>
    </div>
  );
}
