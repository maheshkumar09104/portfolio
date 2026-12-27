import React from 'react';
import { Github, Globe, Linkedin, Mail } from 'lucide-react';
import { isSafeHttpUrl } from '../utils/formatters';

export function Footer({ profile }) {
  const year = new Date().getFullYear();
  const displayName = profile?.fullName || 'Portfolio';

  const socials = [
    isSafeHttpUrl(profile?.githubUrl) && {
      label: 'GitHub',
      href: profile.githubUrl,
      icon: Github,
    },
    isSafeHttpUrl(profile?.linkedinUrl) && {
      label: 'LinkedIn',
      href: profile.linkedinUrl,
      icon: Linkedin,
    },
    isSafeHttpUrl(profile?.websiteUrl) && {
      label: 'Website',
      href: profile.websiteUrl,
      icon: Globe,
    },
    profile?.email && {
      label: 'Email',
      href: `mailto:${profile.email}`,
      icon: Mail,
    },
  ].filter(Boolean);

  return (
    <footer className="border-t border-white/[0.07] bg-surface-950/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <p className="text-sm text-slate-400">
          &copy; {year} <span className="font-medium text-slate-200">{displayName}</span>. Built for clarity and performance.
        </p>

        {socials.length > 0 && (
          <div className="flex items-center gap-2">
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('mailto:') ? undefined : '_blank'}
                rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10 hover:text-indigo-200"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}
