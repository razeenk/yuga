import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Lock,
  LogOut,
  Phone,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  buildRegistrationsCsv,
  checkIsAdmin,
  fetchAllRegistrations,
  fetchEventBookingLimits,
  fetchRegistrationByPassCode,
  getPaymentProofSignedUrl,
  setEventAttendance,
  signInAdmin,
  signOutAdmin,
  updatePaymentStatus,
} from '../services/adminApi';
import { AdminRegistrationRecord, EventBookingLimit, RegistrationStatus } from '../types';
import { getDelegateAvatarPath } from '../utils/avatar';
import { downloadPassAsPng } from '../utils/downloads';
import { FORM_EVENTS, FORM_GAMES } from '../utils/pricing';
import { QrPassScanner } from './QrPassScanner';

interface AdminPageProps {
  onBack: () => void;
}

type AdminTab = 'scanner' | 'list';

const ALL_FORM_ITEMS = [...FORM_EVENTS.map((e) => e.id), ...FORM_GAMES.map((g) => g.id)];

const STATUS_BADGE: Record<RegistrationStatus, { label: string; classes: string }> = {
  pending_verification: {
    label: 'Pending Verification',
    classes: 'bg-[#17171a] border-[#facc15]/50 text-[#facc15]',
  },
  verified: {
    label: 'Payment Verified',
    classes: 'bg-[#141a0d] border-[#80ff2c]/50 text-[#80ff2c]',
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-[#17171a] border-[#f87171]/50 text-[#f87171]',
  },
};

const TeamRosterPanel: React.FC<{
  title: string;
  teamName?: string | null;
  category?: string | null;
  members?: { name: string; phone: string }[] | null;
  lead: { name: string; phone: string; email: string };
  accent?: 'violet' | 'lime';
}> = ({ title, teamName, category, members, lead, accent = 'violet' }) => {
  const extraMembers = members ?? [];
  const totalMembers = 1 + extraMembers.length;
  const borderAccent =
    accent === 'lime'
      ? 'border-[#80ff2c]/40 border-l-[3px] border-l-[#80ff2c]'
      : 'border-[#a78bfa]/40 border-l-[3px] border-l-[#a78bfa]';
  const labelColor = accent === 'lime' ? 'text-[#80ff2c]' : 'text-[#a78bfa]';

  return (
    <div className={`p-3.5 bg-[#0a0a0a] border ${borderAccent} space-y-2.5`}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#27272a]">
        <div className="inline-flex items-center gap-2 font-mono text-[11px]">
          <Users className={`w-3.5 h-3.5 flex-shrink-0 ${labelColor}`} />
          <span className={`uppercase tracking-wider ${labelColor}`}>{title}:</span>
          <strong className="text-[#80ff2c] font-bold">
            {teamName || 'Unnamed Team'}
          </strong>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {category && (
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#141a0d] border border-[#80ff2c]/40 text-[#80ff2c]">
              {category === 'hardware' ? 'Hardware' : category === 'software' ? 'Software' : category}
            </span>
          )}
          <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#17142a] border border-[#a78bfa]/40 text-[#f4f4f5]">
            {totalMembers} {totalMembers === 1 ? 'Member' : 'Members'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 font-mono text-[11px]">
        <div className="p-2.5 bg-[#141a0d] border border-[#80ff2c]/40 space-y-1">
          <div className="text-[9px] uppercase tracking-wider text-[#80ff2c]">
            Member 1 • Team Lead
          </div>
          <div className="text-[#f4f4f5] font-semibold break-words">{lead.name}</div>
          <a
            href={`tel:${lead.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1 text-[#80ff2c] hover:underline"
          >
            <Phone className="w-3 h-3 flex-shrink-0" />
            <span>{lead.phone}</span>
          </a>
          <div className="text-[10px] text-[#a1a1aa] break-all">{lead.email}</div>
        </div>

        {extraMembers.map((member, idx) => (
          <div
            key={`${member.phone}-${idx}`}
            className="p-2.5 bg-[#17171a] border border-[#27272a] space-y-1"
          >
            <div className="text-[9px] uppercase tracking-wider text-[#a78bfa]">
              Member {idx + 2}
            </div>
            <div className="text-[#f4f4f5] font-semibold break-words">{member.name}</div>
            <a
              href={`tel:${member.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1 text-[#80ff2c] hover:underline"
            >
              <Phone className="w-3 h-3 flex-shrink-0" />
              <span>{member.phone}</span>
            </a>
          </div>
        ))}
      </div>

      {extraMembers.length === 0 && (
        <p className="font-mono text-[10px] text-[#a1a1aa]">
          No additional member details recorded for this entry.
        </p>
      )}
    </div>
  );
};

const HackathonTeamPanel: React.FC<{ record: AdminRegistrationRecord }> = ({ record }) => {
  const showHackathon =
    record.selected_events.includes('HACKATHON') ||
    Boolean(record.hackathon_team_name) ||
    Boolean(record.hackathon_members && record.hackathon_members.length > 0);
  const showProjectExpo =
    record.selected_events.includes('PROJECT EXPO') ||
    Boolean(record.project_expo_team_name) ||
    Boolean(record.project_expo_members && record.project_expo_members.length > 0);

  if (!showHackathon && !showProjectExpo) return null;

  const lead = {
    name: record.name,
    phone: record.contact_number,
    email: record.email,
  };

  return (
    <div className="space-y-2.5">
      {showHackathon && (
        <TeamRosterPanel
          title="Hackathon Team"
          teamName={record.hackathon_team_name}
          members={record.hackathon_members}
          lead={lead}
          accent="violet"
        />
      )}
      {showProjectExpo && (
        <TeamRosterPanel
          title="Project Expo Team"
          teamName={record.project_expo_team_name}
          category={record.project_expo_category}
          members={record.project_expo_members}
          lead={lead}
          accent="lime"
        />
      )}
    </div>
  );
};

export const AdminPage: React.FC<AdminPageProps> = ({ onBack }) => {
  const [authChecking, setAuthChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('scanner');
  const [records, setRecords] = useState<AdminRegistrationRecord[]>([]);
  const [bookingLimits, setBookingLimits] = useState<EventBookingLimit[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);

  // Scanner & Desk Check-in state
  const [deskEventFilter, setDeskEventFilter] = useState<string>('ALL');
  const [manualCode, setManualCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupSuccess, setLookupSuccess] = useState<string | null>(null);
  const [activePass, setActivePass] = useState<AdminRegistrationRecord | null>(null);
  const [mutatingKey, setMutatingKey] = useState<string | null>(null);

  // List filters
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RegistrationStatus>('ALL');

  // Proof Modal
  const [proofModalUrl, setProofModalUrl] = useState<string | null>(null);
  const [proofModalTitle, setProofModalTitle] = useState<string>('');
  const [loadingProof, setLoadingProof] = useState(false);

  // Admin ID Pass PNG download state
  const [downloadTarget, setDownloadTarget] = useState<AdminRegistrationRecord | null>(null);
  const downloadQrRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<AdminTab>(activeTab);
  activeTabRef.current = activeTab;

  useEffect(() => {
    if (!downloadTarget) return;
    let cancelled = false;

    const rafId = window.requestAnimationFrame(() => {
      void (async () => {
        try {
          const allItems = [
            ...(downloadTarget.selected_events || []),
            ...(downloadTarget.selected_games || []),
          ];
          const qrCanvas = downloadQrRef.current?.querySelector('canvas') ?? null;
          await downloadPassAsPng({
            passCode: downloadTarget.registration_code,
            name: downloadTarget.name,
            institution: downloadTarget.institution,
            gender: downloadTarget.gender,
            dob: downloadTarget.dob,
            contactNumber: downloadTarget.contact_number,
            participantCategory: downloadTarget.participant_category,
            events: allItems,
            avatarSrc: getDelegateAvatarPath(downloadTarget.gender, downloadTarget.name),
            qrCanvas,
          });
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'Unable to download ID pass.';
          if (!cancelled) {
            if (activeTabRef.current === 'scanner') setLookupError(message);
            else setRecordsError(message);
          }
        } finally {
          if (!cancelled) {
            setDownloadTarget(null);
          }
        }
      })();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [downloadTarget]);

  const loadRegistrations = useCallback(async () => {
    setLoadingRecords(true);
    setRecordsError(null);
    try {
      const [data, limits] = await Promise.all([
        fetchAllRegistrations(),
        fetchEventBookingLimits(),
      ]);
      setRecords(data);
      setBookingLimits(limits);
      setActivePass((prev) =>
        prev ? data.find((r) => r.id === prev.id) ?? prev : null
      );
    } catch (err) {
      setRecordsError(err instanceof Error ? err.message : 'Unable to load registrations.');
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      if (!isSupabaseConfigured) {
        if (mounted) {
          setIsAdmin(false);
          setAuthChecking(false);
        }
        return;
      }
      try {
        const ok = await checkIsAdmin();
        if (!mounted) return;
        setIsAdmin(ok);
        if (ok) {
          void loadRegistrations();
        }
      } finally {
        if (mounted) setAuthChecking(false);
      }
    };
    void init();
    return () => {
      mounted = false;
    };
  }, [loadRegistrations]);

  const syncUpdatedRecord = (updated: AdminRegistrationRecord) => {
    setRecords((prev) => {
      const exists = prev.some((r) => r.id === updated.id);
      return exists
        ? prev.map((r) => (r.id === updated.id ? updated : r))
        : [updated, ...prev];
    });
    setActivePass((prev) => (prev?.id === updated.id ? updated : prev));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setSigningIn(true);
    try {
      await signInAdmin(loginEmail, loginPassword);
      setIsAdmin(true);
      await loadRegistrations();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setIsAdmin(false);
    setRecords([]);
    setActivePass(null);
    setLookupError(null);
    setLookupSuccess(null);
  };

  const handleLookupPass = useCallback(
    async (rawCodeOrQr: string, source: 'scan' | 'manual' = 'manual') => {
      setLookupError(null);
      setLookupSuccess(null);
      setLookupLoading(true);
      try {
        const found = await fetchRegistrationByPassCode(rawCodeOrQr);
        setActivePass(found);
        setManualCode(found.registration_code);
        setLookupSuccess(
          source === 'scan'
            ? `QR scanned successfully! Loaded ${found.registration_code} — ${found.name}.`
            : `Pass found: ${found.registration_code} — ${found.name}.`
        );
        setRecords((prev) =>
          prev.some((r) => r.id === found.id)
            ? prev.map((r) => (r.id === found.id ? found : r))
            : [found, ...prev]
        );
      } catch (err) {
        setLookupError(err instanceof Error ? err.message : 'Unable to look up pass.');
      } finally {
        setLookupLoading(false);
      }
    },
    []
  );

  const handlePaymentStatus = async (id: string, nextStatus: RegistrationStatus) => {
    setMutatingKey(`status:${id}`);
    setLookupError(null);
    setRecordsError(null);
    try {
      const updated = await updatePaymentStatus(id, nextStatus);
      syncUpdatedRecord(updated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update payment status.';
      setLookupError(msg);
      setRecordsError(msg);
    } finally {
      setMutatingKey(null);
    }
  };

  const handleToggleAttendance = async (
    id: string,
    eventName: string,
    currentlyAttended: boolean
  ) => {
    setMutatingKey(`att:${id}:${eventName}`);
    setLookupError(null);
    try {
      const updated = await setEventAttendance(id, eventName, !currentlyAttended);
      syncUpdatedRecord(updated);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Failed to update attendance.');
    } finally {
      setMutatingKey(null);
    }
  };

  const handleViewProof = async (record: AdminRegistrationRecord) => {
    if (!record.payment_proof_path) return;
    setLoadingProof(true);
    setProofModalTitle(`${record.registration_code} — ${record.name}`);
    setProofModalUrl(null);
    try {
      const signedUrl = await getPaymentProofSignedUrl(record.payment_proof_path);
      setProofModalUrl(signedUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to open screenshot.';
      setLookupError(msg);
      setRecordsError(msg);
      setProofModalTitle('');
    } finally {
      setLoadingProof(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      const allItems = [...r.selected_events, ...r.selected_games];
      if (eventFilter !== 'ALL' && !allItems.includes(eventFilter)) return false;

      if (!q) return true;
      return (
        r.registration_code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.utr_number.toLowerCase().includes(q) ||
        r.contact_number.toLowerCase().includes(q) ||
        r.institution.toLowerCase().includes(q) ||
        (r.hackathon_team_name || '').toLowerCase().includes(q) ||
        (r.hackathon_members || []).some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.phone.toLowerCase().includes(q)
        ) ||
        (r.project_expo_team_name || '').toLowerCase().includes(q) ||
        (r.project_expo_category || '').toLowerCase().includes(q) ||
        (r.project_expo_members || []).some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.phone.toLowerCase().includes(q)
        ) ||
        r.email.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, eventFilter, statusFilter]);

  const stats = useMemo(() => {
    const verified = records.filter((r) => r.status === 'verified');
    const pending = records.filter((r) => r.status === 'pending_verification');
    const checkedIn = records.filter((r) => (r.attended_events?.length || 0) > 0);
    const verifiedRevenue = verified.reduce((sum, r) => sum + (r.total_amount || 0), 0);
    return {
      total: records.length,
      verifiedCount: verified.length,
      pendingCount: pending.length,
      checkedInCount: checkedIn.length,
      verifiedRevenue,
    };
  }, [records]);

  const seatBalances = useMemo(() => {
    const activeRecords = records.filter((r) => r.status !== 'rejected');
    return bookingLimits.map((limit) => {
      const normalizedNames = new Set(
        (limit.match_names || []).map((n) => n.trim().toUpperCase())
      );
      const booked = activeRecords.reduce((count, rec) => {
        const allItems = [...(rec.selected_events || []), ...(rec.selected_games || [])];
        const matched = allItems.some((item) => normalizedNames.has(item.trim().toUpperCase()));
        return matched ? count + 1 : count;
      }, 0);
      const balance = Math.max(0, limit.max_slots - booked);
      const fillPercent = limit.max_slots > 0 ? Math.min(100, (booked / limit.max_slots) * 100) : 0;
      const isGroup = limit.event_key === 'hackathon';
      return {
        ...limit,
        booked,
        balance,
        fillPercent,
        isGroup,
      };
    });
  }, [records, bookingLimits]);

  const handleExportCsv = () => {
    const csv = buildRegistrationsCsv(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yuga-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (authChecking) {
    return (
      <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#0a0a0a] px-4">
        <div className="flex items-center gap-3 font-mono text-xs text-[#a1a1aa]">
          <Loader2 className="w-4 h-4 animate-spin text-[#80ff2c]" />
          <span>Checking organizer session...</span>
        </div>
      </section>
    );
  }

  // Organizer Login View
  if (!isAdmin) {
    return (
      <section className="min-h-[calc(100vh-5rem)] py-12 px-4 bg-[#0a0a0a] bg-subtle-grid flex items-center justify-center">
        <div className="w-full max-w-md bg-[#17171a] border-2 border-[#27272a] border-t-4 border-t-[#80ff2c] shadow-brutal-lg p-6 sm:p-8 space-y-6">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#a1a1aa] hover:text-[#80ff2c] mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portal</span>
            </button>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa] mb-1">
              <Lock className="w-3.5 h-3.5" />
              <span>Organizer Access</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f4f4f5]">
              YUGA Desk Console
            </h1>
            <p className="font-sans text-xs sm:text-sm text-[#a1a1aa] mt-1">
              Sign in with your Supabase organizer account to scan passes, confirm payments, and mark attendance.
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div className="p-3.5 bg-[#0a0a0a] border border-[#f87171]/60 font-mono text-xs text-[#f87171]">
              Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code>.
            </div>
          ) : (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label htmlFor="adminEmail" className="block font-mono text-xs text-[#a1a1aa] mb-1.5">
                  Organizer Email
                </label>
                <input
                  id="adminEmail"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="organizer@cas.ac.in"
                  className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-2.5 text-sm text-[#f4f4f5]"
                />
              </div>

              <div>
                <label htmlFor="adminPassword" className="block font-mono text-xs text-[#a1a1aa] mb-1.5">
                  Password
                </label>
                <input
                  id="adminPassword"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-2.5 text-sm text-[#f4f4f5]"
                />
              </div>

              {loginError && (
                <div className="p-3 bg-[#0a0a0a] border border-[#f87171] font-mono text-xs text-[#f87171]">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="btn-brutal w-full py-3.5 text-xs disabled:opacity-60"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In to Desk Console</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  const activePassAllEvents = activePass
    ? [...activePass.selected_events, ...activePass.selected_games]
    : [];
  const activePassAttended = activePass?.attended_events ?? [];

  return (
    <section className="min-h-[calc(100vh-5rem)] py-8 sm:py-12 px-4 sm:px-6 bg-[#0a0a0a] bg-subtle-grid">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#27272a]">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#a1a1aa] hover:text-[#80ff2c] mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portal</span>
            </button>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-[#f4f4f5]">
              Organizer <span className="section-highlight">Desk Console</span>
            </h1>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              disabled={loadingRecords}
              onClick={() => void loadRegistrations()}
              className="btn-outline-brutal px-3.5 sm:px-4 py-2.5 sm:py-2 text-xs flex-1 sm:flex-none justify-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRecords ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="btn-outline-brutal px-3.5 sm:px-4 py-2.5 sm:py-2 text-xs border-[#f87171]/60 text-[#f87171] hover:border-[#f87171] hover:text-[#f87171] flex-1 sm:flex-none justify-center"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#27272a] bg-[#17171a] divide-x divide-y lg:divide-y-0 divide-[#27272a]">
          <div className="p-3 sm:p-4">
            <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#a1a1aa]">
              Total Registrations
            </div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-[#f4f4f5] mt-1">
              {stats.total}
            </div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#a1a1aa]">
              Verified Payments
            </div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-[#80ff2c] mt-1">
              {stats.verifiedCount}{' '}
              <span className="font-mono text-[10px] sm:text-xs text-[#a1a1aa] font-normal block sm:inline">
                (₹{stats.verifiedRevenue})
              </span>
            </div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#a1a1aa]">
              Pending Verification
            </div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-[#facc15] mt-1">
              {stats.pendingCount}
            </div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#a1a1aa]">
              Checked-In Delegates
            </div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-[#a78bfa] mt-1">
              {stats.checkedInCount}
            </div>
          </div>
        </div>

        {/* Seat Balance Panel (Admin Only — hidden from public frontend) */}
        {seatBalances.length > 0 && (
          <div className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#a78bfa] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
                  Admin Only • Live Capacity
                </p>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#f4f4f5]">
                  Balance Seats (Seat-Limited Events)
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#a1a1aa]">
                Rejected bookings automatically free seats
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {seatBalances.map((item) => {
                const isFull = item.balance === 0;
                const isLow = !isFull && item.balance <= Math.max(3, Math.ceil(item.max_slots * 0.2));
                const balanceTextClass = isFull
                  ? 'text-[#f87171]'
                  : isLow
                  ? 'text-[#facc15]'
                  : 'text-[#80ff2c]';
                const barClass = isFull
                  ? 'bg-[#f87171]'
                  : isLow
                  ? 'bg-[#facc15]'
                  : 'bg-[#80ff2c]';
                const borderClass = isFull
                  ? 'border-[#f87171]/50'
                  : isLow
                  ? 'border-[#facc15]/40'
                  : 'border-[#27272a]';

                return (
                  <div
                    key={item.event_key}
                    className={`bg-[#0a0a0a] border ${borderClass} p-2.5 sm:p-3.5 space-y-2 min-w-0`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="font-display font-bold text-[11px] sm:text-xs text-[#f4f4f5] leading-snug break-words min-w-0">
                        {item.event_label}
                      </span>
                      {isFull && (
                        <span className="font-mono text-[8px] sm:text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[#f87171]/15 border border-[#f87171]/50 text-[#f87171] flex-shrink-0">
                          Full
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 font-mono">
                      <div className="whitespace-nowrap">
                        <span className={`font-display font-extrabold text-lg sm:text-xl ${balanceTextClass}`}>
                          {item.balance}
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-[#a1a1aa] ml-1">
                          {item.isGroup
                            ? item.balance === 1
                              ? 'grp left'
                              : 'grps left'
                            : item.balance === 1
                            ? 'seat left'
                            : 'left'}
                        </span>
                      </div>
                      <span className="text-[10px] sm:text-[11px] text-[#a1a1aa]">
                        {item.booked}/{item.max_slots}
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-[#17171a] border border-[#27272a]">
                      <div
                        className={`h-full transition-all duration-200 ${barClass}`}
                        style={{ width: `${item.fillPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('scanner')}
            className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 font-display font-bold text-[11px] sm:text-xs uppercase tracking-wider border transition-colors ${
              activeTab === 'scanner'
                ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
                : 'bg-[#17171a] text-[#a1a1aa] border-[#27272a] hover:border-[#80ff2c] hover:text-[#f4f4f5]'
            }`}
          >
            <QrCode className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Scanner</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 font-display font-bold text-[11px] sm:text-xs uppercase tracking-wider border transition-colors ${
              activeTab === 'list'
                ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
                : 'bg-[#17171a] text-[#a1a1aa] border-[#27272a] hover:border-[#80ff2c] hover:text-[#f4f4f5]'
            }`}
          >
            <Users className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">All ({records.length})</span>
          </button>
        </div>

        {recordsError && (
          <div className="p-3.5 bg-[#17171a] border border-[#f87171] font-mono text-xs text-[#f87171] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{recordsError}</span>
          </div>
        )}

        {/* TAB 1: QR Scanner & Check-In */}
        {activeTab === 'scanner' && (
          <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 items-start">
            {/* Left: Camera + Manual Lookup */}
            <div className="bg-[#17171a] border border-[#27272a] border-t-4 border-t-[#80ff2c] p-5 space-y-5">
              <div>
                <label
                  htmlFor="deskEventFocus"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#a78bfa] mb-1.5"
                >
                  Volunteer Desk Event Focus
                </label>
                <select
                  id="deskEventFocus"
                  value={deskEventFilter}
                  onChange={(e) => setDeskEventFilter(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] px-3 py-2.5 text-xs font-mono text-[#f4f4f5]"
                >
                  <option value="ALL">All Events (Main Desk)</option>
                  {ALL_FORM_ITEMS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <QrPassScanner onDetected={(text) => void handleLookupPass(text, 'scan')} />

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleLookupPass(manualCode, 'manual');
                }}
                className="pt-4 border-t border-[#27272a] space-y-2"
              >
                <label
                  htmlFor="manualCode"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]"
                >
                  Or Enter Pass ID Manually
                </label>
                <div className="flex gap-2">
                  <input
                    id="manualCode"
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="YUGA26-XXXXXX"
                    className="flex-1 bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3 py-2.5 text-xs font-mono uppercase text-[#f4f4f5]"
                  />
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="btn-brutal px-4 py-2.5 text-xs"
                  >
                    {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Find'}
                  </button>
                </div>
              </form>

              {lookupSuccess && (
                <div
                  role="status"
                  className="p-3 bg-[#141a0d] border border-[#80ff2c] font-mono text-xs text-[#80ff2c] flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{lookupSuccess}</span>
                </div>
              )}

              {lookupError && (
                <div className="p-3 bg-[#0a0a0a] border border-[#f87171] font-mono text-xs text-[#f87171] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{lookupError}</span>
                </div>
              )}
            </div>

            {/* Right: Scanned Delegate Panel */}
            <div className="bg-[#17171a] border border-[#27272a] border-t-4 border-t-[#a78bfa] p-6">
              {!activePass ? (
                <div className="py-16 text-center space-y-2">
                  <QrCode className="w-10 h-10 text-[#27272a] mx-auto" />
                  <p className="font-display font-bold text-lg text-[#f4f4f5]">
                    Ready to Scan
                  </p>
                  <p className="font-mono text-xs text-[#a1a1aa] max-w-sm mx-auto">
                    Scan a participant&apos;s ID Pass QR code or enter their Pass ID to verify payment and mark event attendance.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Delegate Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#27272a]">
                    <div className="flex items-center gap-4">
                      <img
                        src={getDelegateAvatarPath(activePass.gender, activePass.name)}
                        alt={activePass.gender}
                        className="w-16 h-16 border-2 border-[#80ff2c] bg-[#0a0a0a] object-cover flex-shrink-0"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-[#80ff2c]">
                            {activePass.registration_code}
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                              STATUS_BADGE[activePass.status].classes
                            }`}
                          >
                            {STATUS_BADGE[activePass.status].label}
                          </span>
                        </div>
                        <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#f4f4f5]">
                          {activePass.name}
                        </h2>
                        <p className="font-sans text-xs text-[#a1a1aa]">
                          {activePass.institution} •{' '}
                          {activePass.participant_category === 'student'
                            ? 'Student'
                            : 'Faculty / Others'}
                        </p>
                      </div>
                    </div>

                    <div className="font-mono text-xs text-[#a1a1aa] space-y-0.5">
                      <div>
                        Phone: <strong className="text-[#f4f4f5]">{activePass.contact_number}</strong>
                      </div>
                      <div>
                        Gender / DOB:{' '}
                        <strong className="text-[#f4f4f5]">
                          {activePass.gender} • {activePass.dob}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <HackathonTeamPanel record={activePass} />

                  {/* Desk Focus Alert if specific event chosen */}
                  {deskEventFilter !== 'ALL' && (
                    <div
                      className={`p-3.5 border font-mono text-xs flex items-center gap-2.5 ${
                        activePassAllEvents.includes(deskEventFilter)
                          ? 'bg-[#141a0d] border-[#80ff2c] text-[#80ff2c]'
                          : 'bg-[#0a0a0a] border-[#f87171] text-[#f87171]'
                      }`}
                    >
                      {activePassAllEvents.includes(deskEventFilter) ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                          <span>
                            Registered for <strong>{deskEventFilter}</strong>
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 flex-shrink-0" />
                          <span>
                            NOT registered for <strong>{deskEventFilter}</strong>
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Payment Confirmation Section */}
                  <div className="bg-[#0a0a0a] border border-[#27272a] p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#a78bfa]">
                          Payment Confirmation
                        </div>
                        <div className="font-mono text-sm text-[#f4f4f5] mt-1">
                          Total: <strong className="text-[#80ff2c]">₹{activePass.total_amount}</strong>{' '}
                          • UTR: <strong className="text-[#f4f4f5]">{activePass.utr_number}</strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {activePass.payment_proof_path && (
                          <button
                            type="button"
                            onClick={() => void handleViewProof(activePass)}
                            className="btn-outline-brutal px-3 py-2 text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Proof</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={downloadTarget !== null}
                          onClick={() => setDownloadTarget(activePass)}
                          className="btn-outline-brutal px-3 py-2 text-xs disabled:opacity-50"
                        >
                          {downloadTarget?.id === activePass.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {downloadTarget?.id === activePass.id ? 'Preparing...' : 'Download Pass'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        disabled={
                          mutatingKey === `status:${activePass.id}` ||
                          activePass.status === 'verified'
                        }
                        onClick={() => void handlePaymentStatus(activePass.id, 'verified')}
                        className="btn-brutal px-4 py-2.5 text-xs flex-1 sm:flex-none justify-center disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {activePass.status === 'verified' ? 'Payment Verified' : 'Confirm Payment'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          mutatingKey === `status:${activePass.id}` ||
                          activePass.status === 'rejected'
                        }
                        onClick={() => void handlePaymentStatus(activePass.id, 'rejected')}
                        className="btn-outline-brutal px-4 py-2.5 text-xs flex-1 sm:flex-none justify-center border-[#f87171]/60 text-[#f87171] hover:border-[#f87171] hover:text-[#f87171] disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>

                  {/* Per-Event Attendance Check-In */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#a78bfa]">
                        Event Attendance ({activePassAttended.length}/{activePassAllEvents.length})
                      </h3>
                      <span className="font-mono text-[11px] text-[#a1a1aa]">
                        Tap to mark attended
                      </span>
                    </div>

                    <div className="space-y-2">
                      {activePassAllEvents.map((eventName) => {
                        const attended = activePassAttended.includes(eventName);
                        const isFocus = deskEventFilter === eventName;
                        const busy = mutatingKey === `att:${activePass.id}:${eventName}`;

                        return (
                          <div
                            key={eventName}
                            className={`p-3.5 border flex flex-wrap items-center justify-between gap-3 ${
                              attended
                                ? 'bg-[#141a0d] border-[#80ff2c]/60'
                                : isFocus
                                ? 'bg-[#17142a] border-[#a78bfa]'
                                : 'bg-[#0a0a0a] border-[#27272a]'
                            }`}
                          >
                            <div>
                              <div className="font-display font-bold text-sm text-[#f4f4f5]">
                                {eventName}
                              </div>
                              <div className="font-mono text-[11px] text-[#a1a1aa]">
                                {attended ? 'Checked in & attended' : 'Not marked attended yet'}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleToggleAttendance(activePass.id, eventName, attended)
                              }
                              className={`px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider border transition-colors ${
                                attended
                                  ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
                                  : 'bg-[#17171a] text-[#f4f4f5] border-[#27272a] hover:border-[#80ff2c] hover:text-[#80ff2c]'
                              }`}
                            >
                              {busy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin inline" />
                              ) : attended ? (
                                'Attended ✓'
                              ) : (
                                'Mark Attended'
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: All Registrations */}
        {activeTab === 'list' && (
          <div className="bg-[#17171a] border border-[#27272a] p-5 sm:p-6 space-y-5">
            {/* Search & Filters */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_220px_190px_auto] gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#a1a1aa] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Pass ID, name, UTR, phone, institution..."
                  className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none pl-9 pr-3 py-2.5 text-xs font-mono text-[#f4f4f5]"
                />
              </div>

              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] px-3 py-2.5 text-xs font-mono text-[#f4f4f5]"
              >
                <option value="ALL">All Events &amp; Games</option>
                {ALL_FORM_ITEMS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | RegistrationStatus)}
                className="bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] px-3 py-2.5 text-xs font-mono text-[#f4f4f5]"
              >
                <option value="ALL">All Statuses</option>
                <option value="pending_verification">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>

              <button
                type="button"
                disabled={filteredRecords.length === 0}
                onClick={handleExportCsv}
                className="btn-outline-brutal px-4 py-2.5 text-xs disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="p-8 text-center bg-[#0a0a0a] border border-[#27272a] font-mono text-xs text-[#a1a1aa]">
                No registrations match your current filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRecords.map((rec) => {
                  const allItems = [...rec.selected_events, ...rec.selected_games];
                  const attendedCount = rec.attended_events?.length || 0;

                  return (
                    <div
                      key={rec.id}
                      className="bg-[#0a0a0a] border border-[#27272a] p-4 space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#80ff2c]">
                            {rec.registration_code}
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                              STATUS_BADGE[rec.status].classes
                            }`}
                          >
                            {STATUS_BADGE[rec.status].label}
                          </span>
                          <span className="font-mono text-[10px] px-2 py-0.5 bg-[#17171a] border border-[#27272a] text-[#a78bfa]">
                            Attended {attendedCount}/{allItems.length}
                          </span>
                        </div>

                        <div className="font-display font-bold text-base text-[#f4f4f5]">
                          {rec.name}{' '}
                          <span className="font-sans font-normal text-xs text-[#a1a1aa]">
                            • {rec.institution}
                          </span>
                        </div>

                        <div className="font-mono text-[11px] text-[#a1a1aa]">
                          {rec.contact_number} • UTR:{' '}
                          <span className="text-[#f4f4f5]">{rec.utr_number}</span> •{' '}
                          <span className="text-[#80ff2c]">₹{rec.total_amount}</span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {allItems.map((evt) => {
                            const isAttended = rec.attended_events?.includes(evt);
                            return (
                              <span
                                key={evt}
                                className={`font-mono text-[10px] px-2 py-0.5 border ${
                                  isAttended
                                    ? 'bg-[#141a0d] border-[#80ff2c]/60 text-[#80ff2c]'
                                    : 'bg-[#17171a] border-[#27272a] text-[#a1a1aa]'
                                }`}
                              >
                                {evt}
                                {isAttended ? ' ✓' : ''}
                              </span>
                            );
                          })}
                        </div>
                        </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {rec.status !== 'verified' && (
                          <button
                            type="button"
                            disabled={mutatingKey === `status:${rec.id}`}
                            onClick={() => void handlePaymentStatus(rec.id, 'verified')}
                            className="btn-brutal px-3 py-2 text-[11px]"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Confirm Pay</span>
                          </button>
                        )}

                        {rec.payment_proof_path && (
                          <button
                            type="button"
                            onClick={() => void handleViewProof(rec)}
                            className="btn-outline-brutal px-3 py-2 text-[11px]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Proof</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={downloadTarget !== null}
                          onClick={() => setDownloadTarget(rec)}
                          className="btn-outline-brutal px-3 py-2 text-[11px] disabled:opacity-50"
                        >
                          {downloadTarget?.id === rec.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>{downloadTarget?.id === rec.id ? 'Preparing...' : 'Pass'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActivePass(rec);
                            setManualCode(rec.registration_code);
                            setActiveTab('scanner');
                          }}
                          className="btn-outline-brutal px-3 py-2 text-[11px]"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Check-In</span>
                        </button>
                      </div>
                      </div>

                      <HackathonTeamPanel record={rec} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hidden off-screen QR canvas used to generate downloadable ID Pass PNGs */}
      {downloadTarget && (
        <div
          ref={downloadQrRef}
          aria-hidden="true"
          className="fixed -left-[9999px] top-0 pointer-events-none"
        >
          <QRCodeCanvas
            value={JSON.stringify({
              pass: downloadTarget.registration_code,
              name: downloadTarget.name,
              institution: downloadTarget.institution,
              events: [
                ...(downloadTarget.selected_events || []),
                ...(downloadTarget.selected_games || []),
              ],
            })}
            size={220}
            level="M"
            includeMargin={false}
          />
        </div>
      )}

      {/* Payment Proof Screenshot Modal */}
      {(loadingProof || proofModalUrl) && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => {
              setProofModalUrl(null);
              setProofModalTitle('');
            }}
            className="fixed inset-0 bg-black/80"
          />
          <div className="relative z-10 bg-[#17171a] border-2 border-[#27272a] shadow-brutal-lg p-5 max-w-lg w-full">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="font-mono text-xs text-[#80ff2c] font-bold">
                {proofModalTitle}
              </span>
              <button
                type="button"
                onClick={() => {
                  setProofModalUrl(null);
                  setProofModalTitle('');
                }}
                aria-label="Close proof modal"
                className="p-1.5 bg-[#0a0a0a] border border-[#27272a] text-[#a1a1aa] hover:text-[#80ff2c]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingProof ? (
              <div className="py-16 flex items-center justify-center gap-2 font-mono text-xs text-[#a1a1aa]">
                <Loader2 className="w-4 h-4 animate-spin text-[#80ff2c]" />
                <span>Loading payment screenshot...</span>
              </div>
            ) : proofModalUrl ? (
              <img
                src={proofModalUrl}
                alt="Payment proof screenshot"
                className="w-full max-h-[70vh] object-contain bg-[#0a0a0a] border border-[#27272a]"
              />
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
};
