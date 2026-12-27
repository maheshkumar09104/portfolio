import { useCallback, useEffect, useState } from 'react';
import { extractErrorMessage } from '../services/api';
import { adminPortfolioService, publicPortfolioService } from '../services/portfolioService';

const EMPTY_PORTFOLIO = {
  profile: null,
  skills: [],
  projects: [],
  certifications: [],
  experience: [],
  education: [],
  resume: null,
};

export function usePortfolioData({ preview = false } = {}) {
  const [data, setData] = useState(EMPTY_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = preview
        ? await adminPortfolioService.getPreviewPortfolio()
        : await publicPortfolioService.getPortfolio();
      setData({
        profile: result?.profile || null,
        skills: Array.isArray(result?.skills) ? result.skills : [],
        projects: Array.isArray(result?.projects) ? result.projects : [],
        certifications: Array.isArray(result?.certifications) ? result.certifications : [],
        experience: Array.isArray(result?.experience) ? result.experience : [],
        education: Array.isArray(result?.education) ? result.education : [],
        resume: result?.resume || null,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load portfolio data.'));
    } finally {
      setLoading(false);
    }
  }, [preview]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (data.profile?.fullName) {
      document.title = preview
        ? `[Preview] ${data.profile.fullName} — Portfolio`
        : `${data.profile.fullName} — Portfolio`;
    } else {
      document.title = import.meta.env.VITE_SITE_TITLE || 'Developer Portfolio';
    }
  }, [data.profile?.fullName, preview]);

  return { data, loading, error, reload: load };
}
