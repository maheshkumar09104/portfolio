import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { FormField } from './components/FormField';
import { ImageUploader } from './components/ImageUploader';
import { PublishBadge } from './components/StatusBadge';
import { splitCommaList } from '../utils/formatters';

const INITIAL_FORM = {
  fullName: '',
  headline: '',
  shortBio: '',
  aboutBio: '',
  careerInterestsText: '',
  location: '',
  availability: '',
  email: '',
  phone: '',
  githubUrl: '',
  linkedinUrl: '',
  websiteUrl: '',
  twitterUrl: '',
  avatar: { url: '', publicId: '' },
  highlights: [],
  isPublished: true,
};

export function ProfileManager() {
  const { toast } = useToast();
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const profile = await adminPortfolioService.getProfile();
        if (!active || !profile) return;
        setForm({
          fullName: profile.fullName || '',
          headline: profile.headline || '',
          shortBio: profile.shortBio || '',
          aboutBio: profile.aboutBio || '',
          careerInterestsText: (profile.careerInterests || []).join(', '),
          location: profile.location || '',
          availability: profile.availability || '',
          email: profile.email || '',
          phone: profile.phone || '',
          githubUrl: profile.githubUrl || '',
          linkedinUrl: profile.linkedinUrl || '',
          websiteUrl: profile.websiteUrl || '',
          twitterUrl: profile.twitterUrl || '',
          avatar: profile.avatar || { url: '', publicId: '' },
          highlights: Array.isArray(profile.highlights) ? profile.highlights : [],
          isPublished: profile.isPublished !== false,
        });
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [toast]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const addHighlight = () => {
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, { label: '', value: '' }],
    }));
  };

  const updateHighlight = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
  };

  const removeHighlight = (index) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      toast.error('Full name is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        headline: form.headline.trim(),
        shortBio: form.shortBio.trim(),
        aboutBio: form.aboutBio.trim(),
        careerInterests: splitCommaList(form.careerInterestsText),
        location: form.location.trim(),
        availability: form.availability.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        githubUrl: form.githubUrl.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        websiteUrl: form.websiteUrl.trim(),
        twitterUrl: form.twitterUrl.trim(),
        avatar: form.avatar,
        highlights: form.highlights.filter((h) => h.label.trim() && h.value.trim()),
        isPublished: form.isPublished,
      };
      await adminPortfolioService.updateProfile(payload);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile settings..." />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Profile Management</h1>
            <PublishBadge isPublished={form.isPublished} />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Update your hero introduction, portrait, about section, and contact links.
          </p>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="glass-card space-y-5 p-6">
            <h2 className="text-base font-bold text-white">Identity & Introduction</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full Name" htmlFor="fullName" required>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  placeholder="Your full name"
                  className="input-field"
                />
              </FormField>

              <FormField label="Availability Badge" htmlFor="availability" hint="Optional status shown in hero">
                <input
                  id="availability"
                  type="text"
                  value={form.availability}
                  onChange={(e) => setField('availability', e.target.value)}
                  placeholder="e.g., Open to Software Engineering Roles"
                  className="input-field"
                />
              </FormField>
            </div>

            <FormField label="Professional Headline" htmlFor="headline">
              <input
                id="headline"
                type="text"
                value={form.headline}
                onChange={(e) => setField('headline', e.target.value)}
                placeholder="e.g., Full-Stack Developer specializing in React & Node.js"
                className="input-field"
              />
            </FormField>

            <FormField label="Hero Introduction" htmlFor="shortBio" hint="Concise 1–3 sentence intro for recruiters">
              <textarea
                id="shortBio"
                rows={3}
                value={form.shortBio}
                onChange={(e) => setField('shortBio', e.target.value)}
                placeholder="Write a crisp introduction for the top of your portfolio..."
                className="input-field"
              />
            </FormField>

            <FormField label="About Section Bio" htmlFor="aboutBio">
              <textarea
                id="aboutBio"
                rows={6}
                value={form.aboutBio}
                onChange={(e) => setField('aboutBio', e.target.value)}
                placeholder="Share your background, engineering approach, and what motivates your work..."
                className="input-field"
              />
            </FormField>

            <FormField
              label="Career Interests"
              htmlFor="careerInterests"
              hint="Comma-separated list (e.g., Distributed Systems, Cloud Architecture, Full-Stack Web)"
            >
              <input
                id="careerInterests"
                type="text"
                value={form.careerInterestsText}
                onChange={(e) => setField('careerInterestsText', e.target.value)}
                placeholder="Backend Engineering, Cloud Native, AI Applications"
                className="input-field"
              />
            </FormField>
          </section>

          <section className="glass-card space-y-5 p-6">
            <h2 className="text-base font-bold text-white">Contact & Social Links</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Public Email" htmlFor="profileEmail">
                <input
                  id="profileEmail"
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </FormField>

              <FormField label="Phone" htmlFor="profilePhone" hint="Optional">
                <input
                  id="profilePhone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="input-field"
                />
              </FormField>

              <FormField label="Location" htmlFor="profileLocation">
                <input
                  id="profileLocation"
                  type="text"
                  value={form.location}
                  onChange={(e) => setField('location', e.target.value)}
                  placeholder="City, Country"
                  className="input-field"
                />
              </FormField>

              <FormField label="Personal Website" htmlFor="websiteUrl">
                <input
                  id="websiteUrl"
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) => setField('websiteUrl', e.target.value)}
                  placeholder="https://yoursite.com"
                  className="input-field"
                />
              </FormField>

              <FormField label="GitHub URL" htmlFor="githubUrl">
                <input
                  id="githubUrl"
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => setField('githubUrl', e.target.value)}
                  placeholder="https://github.com/username"
                  className="input-field"
                />
              </FormField>

              <FormField label="LinkedIn URL" htmlFor="linkedinUrl">
                <input
                  id="linkedinUrl"
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) => setField('linkedinUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="input-field"
                />
              </FormField>
            </div>
          </section>

          <section className="glass-card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">About Highlights</h2>
                <p className="text-xs text-slate-400">Optional quick metrics shown in the About section.</p>
              </div>
              <button type="button" onClick={addHighlight} className="btn-secondary !px-3 !py-1.5 !text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Metric
              </button>
            </div>

            {form.highlights.length === 0 ? (
              <p className="text-xs text-slate-500">No highlights added yet.</p>
            ) : (
              <div className="space-y-3">
                {form.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <input
                      type="text"
                      value={item.value}
                      onChange={(e) => updateHighlight(idx, 'value', e.target.value)}
                      placeholder="Value (e.g., 15+)"
                      className="input-field w-32 shrink-0"
                    />
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateHighlight(idx, 'label', e.target.value)}
                      placeholder="Label (e.g., Projects Shipped)"
                      className="input-field flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => removeHighlight(idx)}
                      aria-label="Remove highlight"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/25 text-rose-300 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-4">
          <section className="glass-card p-6">
            <ImageUploader
              label="Profile Image"
              value={form.avatar}
              onChange={(avatar) => setField('avatar', avatar)}
              folder="profile"
              aspectClass="aspect-square"
            />
          </section>

          <section className="glass-card space-y-4 p-6">
            <h2 className="text-base font-bold text-white">Visibility</h2>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <div>
                <p className="text-sm font-medium text-white">Publish Profile</p>
                <p className="text-xs text-slate-400">
                  When disabled, visitors cannot see your profile info.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setField('isPublished', e.target.checked)}
                className="h-5 w-5 rounded border-white/20 bg-surface-900 accent-indigo-500"
              />
            </label>
          </section>
        </div>
      </div>
    </form>
  );
}
