import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Info,
  Loader2,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, UPI_CONFIG } from '../lib/supabase';
import {
  checkUtrAvailability,
  DUPLICATE_UTR_ERROR_MESSAGE,
  isDuplicateUtrError,
  submitRegistration,
} from '../services/registrationApi';
import { EVENTS_DATA } from '../data/events';
import { Event, GenderOption, ParticipantCategory, RegistrationReceipt } from '../types';
import { getDelegateAvatarPath } from '../utils/avatar';
import { downloadPassAsPng } from '../utils/downloads';
import {
  AMOUNT_PAID_OPTIONS,
  calculateRegistrationBreakdown,
  FORM_EVENTS,
  FORM_GAMES,
  HACKATHON_EVENT_ID,
  HACKATHON_EXTRA_MEMBERS,
  HACKATHON_TEAM_FEE,
  mapEventIdToFormSelection,
  PROJECT_EXPO_EVENT_ID,
  PROJECT_EXPO_EXTRA_MEMBERS,
  PROJECT_EXPO_FEE_PER_HEAD,
} from '../utils/pricing';
import {
  isValidUtrFormat,
  normalizeUtrNumber,
  RegistrationFormValues,
  registrationFormSchema,
  step1Fields,
  step2Fields,
} from '../utils/registrationSchema';

interface RegistrationPageProps {
  preselectedEventId?: string;
  onBack: () => void;
}

const GENDER_OPTIONS: GenderOption[] = ['Male', 'Female'];

const STEPS = [
  { number: 1, label: 'Personal Details' },
  { number: 2, label: 'Events & Games' },
  { number: 3, label: 'Payment & Proof' },
] as const;

const EMPTY_HACKATHON_MEMBERS = Array.from({ length: HACKATHON_EXTRA_MEMBERS }, () => ({
  name: '',
  phone: '',
}));

const DAY_GROUPS: { day: 1 | 2; label: string; date: string; desc: string }[] = [
  {
    day: 1,
    label: 'Day 1',
    date: 'Jan 07, 2027',
    desc: 'Workshops, Debugging & Creative Contests',
  },
  {
    day: 2,
    label: 'Day 2',
    date: 'Jan 08, 2027',
    desc: 'Workshops, Hackathon, Output Prediction, Treasure Hunt & Gaming',
  },
];

function parseTimeMinutes(value: string | undefined): number {
  if (!value) return Number.MAX_SAFE_INTEGER;
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return Number.MAX_SAFE_INTEGER;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function getEventTimeSortKey(event?: Event): [number, number] {
  if (!event?.time) return [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
  const [startPart, endPart] = event.time.split(/[–-]/);
  return [parseTimeMinutes(startPart), parseTimeMinutes(endPart)];
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

interface UpiAppOption {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  schemePrefix: string;
  accentClass: string;
}

const IOS_UPI_APPS: UpiAppOption[] = [
  {
    id: 'gpay',
    name: 'Google Pay',
    subtitle: 'Open directly in GPay',
    badge: 'G',
    schemePrefix: 'tez://upi/pay?',
    accentClass: 'bg-[#1a73e8]/15 border-[#1a73e8]/50 text-[#60a5fa]',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    subtitle: 'Open directly in PhonePe',
    badge: 'Pe',
    schemePrefix: 'phonepe://pay?',
    accentClass: 'bg-[#5f259f]/20 border-[#a78bfa]/50 text-[#c4b5fd]',
  },
  {
    id: 'paytm',
    name: 'Paytm',
    subtitle: 'Open directly in Paytm',
    badge: 'P',
    schemePrefix: 'paytmmp://pay?',
    accentClass: 'bg-[#00baf2]/15 border-[#38bdf8]/50 text-[#7dd3fc]',
  },
  {
    id: 'bhim',
    name: 'BHIM',
    subtitle: 'Open directly in BHIM UPI',
    badge: 'B',
    schemePrefix: 'bhim://upi/pay?',
    accentClass: 'bg-[#141a0d] border-[#80ff2c]/50 text-[#80ff2c]',
  },
  {
    id: 'other',
    name: 'Other UPI App',
    subtitle: 'Default system UPI handler',
    badge: 'UPI',
    schemePrefix: 'upi://pay?',
    accentClass: 'bg-[#17171a] border-[#27272a] text-[#a1a1aa]',
  },
];

export const RegistrationPage: React.FC<RegistrationPageProps> = ({
  preselectedEventId,
  onBack,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [utrStatus, setUtrStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [upiPickerOpen, setUpiPickerOpen] = useState(false);
  const [downloadingPass, setDownloadingPass] = useState(false);
  const [passDownloaded, setPassDownloaded] = useState(false);
  const [pendingLeaveAction, setPendingLeaveAction] = useState<'new' | 'home' | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);
  const idCardRef = useRef<HTMLDivElement>(null);
  const [submittedDetails, setSubmittedDetails] = useState<{
    name: string;
    email: string;
    dob: string;
    gender: GenderOption;
    institution: string;
    contactNumber: string;
    participantCategory: ParticipantCategory;
  } | null>(null);

  const initialSelection = useMemo(
    () => mapEventIdToFormSelection(preselectedEventId),
    [preselectedEventId]
  );

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    getValues,
    trigger,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      dob: '',
      institution: '',
      contactNumber: '',
      participantCategory: 'student',
      selectedEvents: initialSelection.events,
      selectedGames: initialSelection.games,
      hackathonTeamName: '',
      hackathonMembers: EMPTY_HACKATHON_MEMBERS.map((m) => ({ ...m })),
      projectExpoTeamName: '',
      projectExpoCategory: undefined,
      projectExpoMembers: EMPTY_HACKATHON_MEMBERS.map((m) => ({ ...m })),
      amountPaidLabel: AMOUNT_PAID_OPTIONS.student,
      utrNumber: '',
    },
  });

  const leadName = watch('name');
  const leadEmail = watch('email');
  const leadPhone = watch('contactNumber');
  const gender = watch('gender');
  const participantCategory = watch('participantCategory');
  const selectedEvents = watch('selectedEvents');
  const selectedGames = watch('selectedGames');
  const hackathonTeamName = watch('hackathonTeamName');
  const hackathonMembers = watch('hackathonMembers');
  const projectExpoTeamName = watch('projectExpoTeamName');
  const projectExpoCategory = watch('projectExpoCategory');
  const projectExpoMembers = watch('projectExpoMembers');
  const amountPaidLabel = watch('amountPaidLabel');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (!preselectedEventId) return;
    const mapped = mapEventIdToFormSelection(preselectedEventId);
    if (mapped.events.length > 0) {
      const next = Array.from(new Set([...selectedEvents, ...mapped.events]));
      setValue('selectedEvents', next, { shouldValidate: true });
    }
    if (mapped.games.length > 0) {
      const next = Array.from(new Set([...selectedGames, ...mapped.games]));
      setValue('selectedGames', next, { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedEventId]);

  useEffect(() => {
    setValue('amountPaidLabel', AMOUNT_PAID_OPTIONS[participantCategory], {
      shouldValidate: true,
    });
  }, [participantCategory, setValue]);

  useEffect(() => {
    return () => {
      if (proofPreviewUrl) {
        URL.revokeObjectURL(proofPreviewUrl);
      }
    };
  }, [proofPreviewUrl]);

  const projectExpoExtraCount = (projectExpoMembers ?? [])
    .slice(0, PROJECT_EXPO_EXTRA_MEMBERS)
    .filter((m) => m.name.trim().length > 0 || m.phone.trim().length > 0).length;

  const totalSelectedCount = selectedEvents.length + selectedGames.length;
  const {
    hasHackathon,
    hasProjectExpo,
    otherItemCount,
    feePerEvent,
    hackathonFee,
    projectExpoMemberCount,
    projectExpoFee,
    totalAmount,
  } = calculateRegistrationBreakdown(
    participantCategory,
    selectedEvents,
    selectedGames,
    projectExpoExtraCount
  );

  const feeParts: string[] = [];
  if (otherItemCount > 0) feeParts.push(`${otherItemCount} × ₹${feePerEvent}`);
  if (hasHackathon) feeParts.push(`Hackathon (₹${hackathonFee})`);
  if (hasProjectExpo) {
    feeParts.push(
      `Project Expo (${projectExpoMemberCount} × ₹${PROJECT_EXPO_FEE_PER_HEAD} = ₹${projectExpoFee})`
    );
  }
  const feeFormulaText = feeParts.length > 0 ? feeParts.join(' + ') : `0 × ₹${feePerEvent}`;

  const eventById = useMemo(() => {
    const map = new Map<string, Event>();
    EVENTS_DATA.forEach((evt) => map.set(evt.id, evt));
    return map;
  }, []);

  const optionsByDay = useMemo(() => {
    return DAY_GROUPS.map((group) => {
      const events = FORM_EVENTS.map((option) => ({
        option,
        event: option.eventRef ? eventById.get(option.eventRef) : undefined,
      }))
        .filter((entry) => entry.event?.day === group.day)
        .sort((a, b) => {
          const [aStart, aEnd] = getEventTimeSortKey(a.event);
          const [bStart, bEnd] = getEventTimeSortKey(b.event);
          if (aStart !== bStart) return aStart - bStart;
          return aEnd - bEnd;
        });

      const games = FORM_GAMES.map((game) => ({
        game,
        event: game.eventRef ? eventById.get(game.eventRef) : undefined,
      })).filter((entry) => entry.event?.day === group.day);

      return { group, events, games };
    });
  }, [eventById]);

  const isIos = useMemo(() => isIosDevice(), []);

  const upiQuery = useMemo(() => {
    const params = new URLSearchParams({
      pa: UPI_CONFIG.vpa,
      pn: UPI_CONFIG.payeeName,
      am: String(totalAmount),
      cu: 'INR',
      tn: 'YUGA Registration',
    });
    // Use %20 instead of + so iOS UPI apps (GPay/Paytm) parse names cleanly
    return params.toString().replace(/\+/g, '%20');
  }, [totalAmount]);

  const upiUri = `upi://pay?${upiQuery}`;

  useEffect(() => {
    if (!receipt || passDownloaded) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [receipt, passDownloaded]);

  useEffect(() => {
    if (!upiPickerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUpiPickerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [upiPickerOpen]);

  const toggleOption = (field: 'selectedEvents' | 'selectedGames', id: string) => {
    const current = field === 'selectedEvents' ? selectedEvents : selectedGames;
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    setValue(field, next, { shouldValidate: true });
  };

  const handleNextStep = async () => {
    if (currentStep === 1) {
      const valid = await trigger([...step1Fields]);
      if (valid) {
        setCurrentStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (currentStep === 2) {
      const valid = await trigger([...step2Fields]);
      if (valid) {
        setCurrentStep(3);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handlePreviousStep = () => {
    setSubmitError(null);
    setCurrentStep((prev) => (prev === 3 ? 2 : 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProofError(null);

    if (!file) {
      setProofFile(null);
      if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
      setProofPreviewUrl(null);
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProofError('Please upload a JPG, PNG, or WebP screenshot.');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setProofError('Payment proof must be 3 MB or smaller.');
      return;
    }

    if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    setProofFile(file);
    setProofPreviewUrl(URL.createObjectURL(file));
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_CONFIG.vpa);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const utrField = register('utrNumber');

  const handleUtrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    utrField.onChange(e);
    setUtrStatus('idle');
    if (submitError) {
      setSubmitError(null);
    }
    if (errors.utrNumber?.type === 'manual') {
      clearErrors('utrNumber');
    }
  };

  const handleUtrBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    await utrField.onBlur(e);
    const normalized = normalizeUtrNumber(e.target.value);
    if (!isValidUtrFormat(normalized)) {
      setUtrStatus('idle');
      return;
    }

    setUtrStatus('checking');
    const available = await checkUtrAvailability(normalized);
    if (normalizeUtrNumber(getValues('utrNumber')) !== normalized) {
      return;
    }

    if (available === false) {
      setUtrStatus('taken');
      setError('utrNumber', {
        type: 'manual',
        message: DUPLICATE_UTR_ERROR_MESSAGE,
      });
    } else if (available === true) {
      setUtrStatus('available');
      if (errors.utrNumber?.type === 'manual') {
        clearErrors('utrNumber');
      }
    } else {
      setUtrStatus('idle');
    }
  };

  const onSubmit = async (values: RegistrationFormValues) => {
    setSubmitError(null);

    if (utrStatus === 'taken') {
      setError('utrNumber', {
        type: 'manual',
        message: DUPLICATE_UTR_ERROR_MESSAGE,
      });
      setSubmitError(DUPLICATE_UTR_ERROR_MESSAGE);
      return;
    }

    if (!proofFile) {
      const msg = 'Please upload your payment proof screenshot.';
      setProofError(msg);
      setSubmitError(msg);
      return;
    }

    try {
      const response = await submitRegistration({
        name: values.name,
        email: values.email,
        dob: values.dob,
        gender: values.gender,
        institution: values.institution,
        contactNumber: values.contactNumber,
        participantCategory: values.participantCategory,
        selectedEvents: values.selectedEvents,
        selectedGames: values.selectedGames,
        hackathonTeamName: values.selectedEvents.includes(HACKATHON_EVENT_ID)
          ? values.hackathonTeamName?.trim()
          : undefined,
        hackathonMembers: values.selectedEvents.includes(HACKATHON_EVENT_ID)
          ? (values.hackathonMembers ?? [])
              .slice(0, HACKATHON_EXTRA_MEMBERS)
              .map((m) => ({
                name: m.name.trim(),
                phone: m.phone.trim(),
              }))
              .filter((m) => m.name.length > 0 || m.phone.length > 0)
          : undefined,
        projectExpoTeamName: values.selectedEvents.includes(PROJECT_EXPO_EVENT_ID)
          ? values.projectExpoTeamName?.trim()
          : undefined,
        projectExpoCategory: values.selectedEvents.includes(PROJECT_EXPO_EVENT_ID)
          ? values.projectExpoCategory
          : undefined,
        projectExpoMembers: values.selectedEvents.includes(PROJECT_EXPO_EVENT_ID)
          ? (values.projectExpoMembers ?? [])
              .slice(0, PROJECT_EXPO_EXTRA_MEMBERS)
              .map((m) => ({
                name: m.name.trim(),
                phone: m.phone.trim(),
              }))
              .filter((m) => m.name.length > 0 || m.phone.length > 0)
          : undefined,
        amountPaidLabel: values.amountPaidLabel,
        utrNumber: normalizeUtrNumber(values.utrNumber),
        paymentProofFile: proofFile,
      });

      setSubmittedDetails({
        name: values.name,
        email: values.email,
        dob: values.dob,
        gender: values.gender,
        institution: values.institution,
        contactNumber: values.contactNumber,
        participantCategory: values.participantCategory,
      });
      setReceipt(response);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#80ff2c', '#721199', '#a78bfa', '#f4f4f5'],
        });
      } catch {
        // Ignore if blocked
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to submit registration. Please try again.';
      if (isDuplicateUtrError(err) || message === DUPLICATE_UTR_ERROR_MESSAGE) {
        setUtrStatus('taken');
        setError('utrNumber', {
          type: 'manual',
          message,
        });
      }
      setSubmitError(message);
    }
  };

  const handleResetNew = () => {
    setReceipt(null);
    setSubmittedDetails(null);
    setSubmitError(null);
    setUtrStatus('idle');
    setPassDownloaded(false);
    setPendingLeaveAction(null);
    setDownloadError(null);
    setProofError(null);
    setProofFile(null);
    if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    setProofPreviewUrl(null);
    setCurrentStep(1);
    reset({
      name: '',
      email: '',
      dob: '',
      institution: '',
      contactNumber: '',
      participantCategory: 'student',
      selectedEvents: [],
      selectedGames: [],
      hackathonTeamName: '',
      hackathonMembers: EMPTY_HACKATHON_MEMBERS.map((m) => ({ ...m })),
      projectExpoTeamName: '',
      projectExpoCategory: undefined,
      projectExpoMembers: EMPTY_HACKATHON_MEMBERS.map((m) => ({ ...m })),
      amountPaidLabel: AMOUNT_PAID_OPTIONS.student,
      utrNumber: '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPass = async () => {
    if (!receipt || !submittedDetails) return;
    setDownloadError(null);
    setDownloadingPass(true);
    try {
      const qrCanvas = idCardRef.current?.querySelector('canvas') ?? null;
      await downloadPassAsPng({
        passCode: receipt.registration_code,
        name: submittedDetails.name,
        institution: submittedDetails.institution,
        gender: submittedDetails.gender,
        dob: submittedDetails.dob,
        contactNumber: submittedDetails.contactNumber,
        participantCategory: submittedDetails.participantCategory,
        events: [...receipt.selected_events, ...receipt.selected_games],
        avatarSrc: getDelegateAvatarPath(submittedDetails.gender, submittedDetails.name),
        qrCanvas,
      });
      setPassDownloaded(true);
      setPendingLeaveAction(null);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Unable to download ID pass.');
    } finally {
      setDownloadingPass(false);
    }
  };

  // Confirmation ID Card Pass View
  if (receipt && submittedDetails) {
    const allRegistered = [...receipt.selected_events, ...receipt.selected_games];
    const passQrPayload = JSON.stringify({
      pass: receipt.registration_code,
      name: submittedDetails.name,
      institution: submittedDetails.institution,
      events: allRegistered,
    });
    const avatarSrc = getDelegateAvatarPath(submittedDetails.gender, submittedDetails.name);

    return (
      <section className="min-h-[calc(100vh-5rem)] py-10 sm:py-14 px-4 sm:px-6 bg-[#0a0a0a] bg-subtle-grid">
        <div className="max-w-xl mx-auto space-y-6">
          {/* Status Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#141a0d] border border-[#80ff2c]/40 px-4 py-3">
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#80ff2c] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Registration Confirmed — Your Event Pass is Ready</span>
            </p>
            <span className="font-mono text-xs text-[#f4f4f5] font-bold">
              {receipt.registration_code}
            </span>
          </div>

          {/* Reminder to Download Pass */}
          {passDownloaded ? (
            <div className="bg-[#141a0d] border border-[#80ff2c]/40 border-l-4 border-l-[#80ff2c] px-4 py-3 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#80ff2c] flex-shrink-0 mt-0.5" />
              <div className="font-mono text-xs space-y-0.5">
                <div className="text-[#80ff2c] font-bold uppercase tracking-wider">
                  ID Pass Downloaded
                </div>
                <p className="font-sans text-xs text-[#a1a1aa]">
                  Keep it saved on your phone and show this QR code at the campus check-in desk.
                </p>
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="bg-[#1a1608] border border-[#facc15]/50 border-l-4 border-l-[#facc15] px-4 py-3.5 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-[#facc15] flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#facc15]">
                  Reminder: Download Your ID Pass Now
                </div>
                <p className="font-sans text-xs text-[#f4f4f5]/90 leading-relaxed">
                  Please tap <strong className="text-[#80ff2c]">Download ID Pass</strong> below (or take a screenshot) before closing or leaving this page. You&apos;ll need this QR pass for entry at the campus check-in desk.
                </p>
              </div>
            </div>
          )}

          {receipt.hackathon_team_name && (
            <div className="bg-[#17142a] border border-[#a78bfa]/40 px-4 py-3 font-mono text-xs space-y-1">
              <div className="text-[#a78bfa]">
                Hackathon Group: <strong className="text-[#f4f4f5]">{receipt.hackathon_team_name}</strong>
              </div>
              {receipt.hackathon_members && receipt.hackathon_members.length > 0 && (
                <div className="text-[11px] text-[#a1a1aa]">
                  Members: {submittedDetails.name} (Lead),{' '}
                  {receipt.hackathon_members.map((m) => m.name).join(', ')}
                </div>
              )}
            </div>
          )}

          {receipt.project_expo_team_name && (
            <div className="bg-[#141a0d] border border-[#80ff2c]/40 px-4 py-3 font-mono text-xs space-y-1">
              <div className="text-[#80ff2c] flex flex-wrap items-center gap-2">
                <span>
                  Project Expo Team:{' '}
                  <strong className="text-[#f4f4f5]">{receipt.project_expo_team_name}</strong>
                </span>
                {receipt.project_expo_category && (
                  <span className="px-2 py-0.5 bg-[#0a0a0a] border border-[#80ff2c]/40 text-[#80ff2c] text-[10px] uppercase tracking-wider">
                    {receipt.project_expo_category === 'hardware' ? 'Hardware' : 'Software'}
                  </span>
                )}
              </div>
              {receipt.project_expo_members && receipt.project_expo_members.length > 0 && (
                <div className="text-[11px] text-[#a1a1aa]">
                  Members: {submittedDetails.name} (Lead),{' '}
                  {receipt.project_expo_members.map((m) => m.name).join(', ')}
                </div>
              )}
            </div>
          )}

          {/* Standard Vertical ID Card */}
          <div className="flex justify-center">
            <div
              ref={idCardRef}
              className="w-[380px] max-w-full bg-[#111114] border-2 border-[#27272a] shadow-brutal-lg flex flex-col box-border"
            >
              {/* Dual-Tone Top Accent Bar (matches avatar purple/lime rim light) */}
              <div className="grid grid-cols-2 h-1.5 w-full">
                <div className="bg-[#721199]" />
                <div className="bg-[#80ff2c]" />
              </div>

              {/* Lanyard Slot & Event Header */}
              <div className="bg-[#0a0a0a] border-b border-[#27272a] px-5 pt-3.5 pb-4">
                <div
                  aria-hidden="true"
                  className="w-14 h-2.5 rounded-full bg-[#17171a] border border-[#27272a] mx-auto mb-3.5"
                />

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={`${import.meta.env.BASE_URL || '/'}logo.png`}
                      alt="YUGA logo"
                      decoding="sync"
                      className="h-10 w-auto object-contain flex-shrink-0"
                    />
                    <div>
                      <div className="font-display font-extrabold text-base leading-[1.2] text-[#f4f4f5]">
                        YUGA
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.14em] leading-[1.2] text-[#a78bfa] mt-0.5">
                        Official Event Pass
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center justify-center font-mono text-[10px] font-bold uppercase tracking-[0.08em] leading-none px-3 h-7 bg-[#721199] text-[#f4f4f5]">
                    Jan 7–8, 2027
                  </span>
                </div>
              </div>

              {/* Center Avatar & Delegate Identity */}
              <div className="px-5 pt-6 pb-5 flex flex-col items-center text-center bg-[#111114]">
                <div className="w-[120px] h-[120px] p-[2px] bg-gradient-to-r from-[#721199] via-[#27272a] to-[#80ff2c] mb-3.5">
                  <img
                    src={avatarSrc}
                    alt={`${submittedDetails.gender} delegate avatar`}
                    decoding="sync"
                    className="w-full h-full object-cover bg-[#0a0a0a] block"
                  />
                </div>

                <span
                  className={`inline-flex items-center justify-center font-mono text-[10px] font-bold uppercase tracking-[0.12em] leading-none px-3.5 h-7 mb-2.5 border ${
                    submittedDetails.participantCategory === 'student'
                      ? 'bg-[#141a0d] border-[#80ff2c]/50 text-[#80ff2c]'
                      : 'bg-[#17142a] border-[#a78bfa]/50 text-[#a78bfa]'
                  }`}
                >
                  {submittedDetails.participantCategory === 'student'
                    ? 'Student Delegate'
                    : 'Faculty / Guest'}
                </span>

                <h1 className="font-display font-extrabold text-[22px] leading-[1.25] text-[#f4f4f5] break-words w-full">
                  {submittedDetails.name}
                </h1>
                <p className="font-sans text-xs text-[#a1a1aa] mt-1 leading-[1.35] w-full">
                  {submittedDetails.institution}
                </p>
              </div>

              {/* Aligned Delegate Info Grid */}
              <div className="px-5 pb-4">
                <div className="border border-[#27272a] bg-[#0a0a0a] divide-y divide-[#27272a] font-mono text-[11px] leading-[1.35]">
                  <div className="grid grid-cols-2 divide-x divide-[#27272a]">
                    <div className="px-3.5 py-2.5">
                      <span className="text-[9px] uppercase tracking-wider text-[#a1a1aa] block leading-[1.3]">
                        Pass ID
                      </span>
                      <span className="text-[#80ff2c] font-bold mt-0.5 block leading-[1.3]">
                        {receipt.registration_code}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5">
                      <span className="text-[9px] uppercase tracking-wider text-[#a1a1aa] block leading-[1.3]">
                        Gender
                      </span>
                      <span className="text-[#f4f4f5] font-semibold mt-0.5 block leading-[1.3]">
                        {submittedDetails.gender}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 divide-x divide-[#27272a]">
                    <div className="px-3.5 py-2.5">
                      <span className="text-[9px] uppercase tracking-wider text-[#a1a1aa] block leading-[1.3]">
                        DOB
                      </span>
                      <span className="text-[#f4f4f5] font-semibold mt-0.5 block leading-[1.3]">
                        {submittedDetails.dob}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5">
                      <span className="text-[9px] uppercase tracking-wider text-[#a1a1aa] block leading-[1.3]">
                        Contact
                      </span>
                      <span className="text-[#f4f4f5] font-semibold mt-0.5 block break-words leading-[1.3]">
                        {submittedDetails.contactNumber}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Access List */}
              <div className="px-5 pb-5">
                <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#a78bfa] text-center mb-2 leading-[1.3]">
                  Event Access ({allRegistered.length})
                </div>
                <div className="space-y-1.5">
                  {allRegistered.map((item) => (
                    <div
                      key={item}
                      className="w-full min-h-[30px] px-3 py-1.5 bg-[#141a0d] border border-[#80ff2c]/40 flex items-center justify-center text-center font-mono text-[10px] font-semibold text-[#f4f4f5] leading-snug"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Centered QR Code Strip */}
              <div className="mt-auto bg-[#0a0a0a] border-t border-dashed border-[#27272a] px-5 py-4 flex items-center justify-center">
                <div className="bg-white p-2 border border-[#27272a] inline-block">
                  <QRCodeCanvas value={passQrPayload} size={86} level="M" includeMargin={false} />
                </div>
              </div>

              {/* Official Footer Bar */}
              <div className="bg-[#721199] px-4 py-2.5 flex items-center justify-center text-center font-mono text-[9px] font-bold uppercase tracking-[0.12em] leading-none text-[#f4f4f5]">
                College of Applied Science (IHRD), Vazhakkad
              </div>
            </div>
          </div>

          {downloadError && (
            <div className="p-3 bg-[#17171a] border border-[#f87171] font-mono text-xs text-[#f87171] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{downloadError}</span>
            </div>
          )}

          <div className="max-w-[380px] mx-auto space-y-3">
            <button
              type="button"
              disabled={downloadingPass}
              onClick={() => void handleDownloadPass()}
              className="btn-brutal w-full py-3.5 px-5 text-xs disabled:opacity-60"
            >
              {downloadingPass ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Preparing ID Pass...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download ID Pass</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!passDownloaded) {
                    setPendingLeaveAction('new');
                    return;
                  }
                  handleResetNew();
                }}
                className="btn-outline-brutal py-3 px-3 text-xs"
              >
                New Entry
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!passDownloaded) {
                    setPendingLeaveAction('home');
                    return;
                  }
                  onBack();
                }}
                className="btn-outline-brutal py-3 px-3 text-xs"
              >
                Back to Home
              </button>
            </div>

            {pendingLeaveAction && !passDownloaded && (
              <div className="p-3.5 bg-[#1a1608] border border-[#facc15]/50 space-y-3">
                <div className="flex items-start gap-2 font-mono text-[11px] text-[#facc15]">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    You haven&apos;t downloaded your ID pass yet. Download it before leaving so you don&apos;t lose your QR code.
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={downloadingPass}
                    onClick={() => void handleDownloadPass()}
                    className="btn-brutal px-4 py-2 text-[11px] flex-1 justify-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const action = pendingLeaveAction;
                      setPendingLeaveAction(null);
                      if (action === 'new') handleResetNew();
                      else onBack();
                    }}
                    className="btn-outline-brutal px-4 py-2 text-[11px] justify-center"
                  >
                    Leave Anyway
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingLeaveAction(null)}
                    className="px-3 py-2 font-mono text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5]"
                  >
                    Stay
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-5rem)] py-10 sm:py-14 px-4 sm:px-6 bg-[#0a0a0a] bg-subtle-grid">
      <div className="max-w-3xl mx-auto">
        {/* Top Header */}
        <div className="pb-6 mb-8 border-b border-[#27272a]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#a1a1aa] hover:text-[#80ff2c] transition-colors mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Festival Portal</span>
          </button>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#f4f4f5]">
            YUGA <span className="section-highlight">Registration</span>
          </h1>
          <p className="font-sans text-sm text-[#a1a1aa] mt-2">
            Complete the 3-step form below. Required fields are marked with <span className="text-[#80ff2c]">*</span>.
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="grid grid-cols-3 border border-[#27272a] bg-[#17171a] divide-x divide-[#27272a] mb-8">
          {STEPS.map((step) => {
            const isActive = currentStep === step.number;
            const isDone = currentStep > step.number;
            return (
              <div
                key={step.number}
                className={`p-2.5 sm:p-4 transition-colors min-w-0 ${
                  isActive
                    ? 'bg-[#141a0d] border-b-2 border-b-[#80ff2c]'
                    : isDone
                    ? 'bg-[#17171a]'
                    : 'bg-[#0a0a0a]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 sm:gap-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider">
                  <span className={isActive || isDone ? 'text-[#80ff2c] font-bold' : 'text-[#a1a1aa]'}>
                    Step 0{step.number}
                  </span>
                  {isDone && <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#80ff2c] flex-shrink-0" />}
                </div>
                <div
                  className={`font-display font-bold text-[11px] sm:text-sm leading-tight mt-1 ${
                    isActive || isDone ? 'text-[#f4f4f5]' : 'text-[#a1a1aa]'
                  }`}
                >
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-8 p-4 bg-[#17142a] border border-[#a78bfa]/50 flex items-start gap-3 font-mono text-xs text-[#f4f4f5]">
            <Info className="w-4 h-4 text-[#a78bfa] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#a78bfa] block mb-1">Supabase Backend Not Connected Yet</strong>
              <span>
                Add <code className="text-[#80ff2c]">VITE_SUPABASE_URL</code> and{' '}
                <code className="text-[#80ff2c]">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="text-[#80ff2c]">.env.local</code> and run{' '}
                <code className="text-[#80ff2c]">supabase/schema.sql</code> to save submissions live.
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* STEP 1 — First Page */}
          {currentStep === 1 && (
            <div className="bg-[#17171a] border border-[#27272a] border-t-4 border-t-[#80ff2c] shadow-brutal p-6 sm:p-8 space-y-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa]">
                  Page 1 of 3
                </p>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#f4f4f5]">
                  Participant Information
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                    NAME <span className="text-[#80ff2c]">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="Your full name"
                    {...register('name')}
                    className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-3 text-sm text-[#f4f4f5] font-sans"
                  />
                  {errors.name && (
                    <p className="mt-1 font-mono text-[11px] text-[#f87171]">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                    EMAIL <span className="text-[#80ff2c]">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    {...register('email')}
                    className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-3 text-sm text-[#f4f4f5] font-sans"
                  />
                  {errors.email && (
                    <p className="mt-1 font-mono text-[11px] text-[#f87171]">{errors.email.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="min-w-0 w-full">
                    <label htmlFor="dob" className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                      DOB <span className="text-[#80ff2c]">*</span>
                    </label>
                    <input
                      id="dob"
                      type="date"
                      max={todayIso}
                      {...register('dob')}
                      className="block w-full min-w-0 max-w-full appearance-none bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-3 text-sm text-left text-[#f4f4f5] font-mono"
                    />
                    {errors.dob && (
                      <p className="mt-1 font-mono text-[11px] text-[#f87171]">{errors.dob.message}</p>
                    )}
                  </div>

                  <div className="min-w-0 w-full">
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                      GENDER <span className="text-[#80ff2c]">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2 w-full">
                      {GENDER_OPTIONS.map((option) => {
                        const active = gender === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setValue('gender', option, { shouldValidate: true })}
                            className={`py-3 px-2 border font-mono text-xs transition-colors ${
                              active
                                ? 'bg-[#141a0d] border-[#80ff2c] text-[#80ff2c] font-bold'
                                : 'bg-[#0a0a0a] border-[#27272a] text-[#a1a1aa] hover:border-[#a78bfa] hover:text-[#f4f4f5]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    {errors.gender && (
                      <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                        {errors.gender.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="institution" className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                    INSTITUTION <span className="text-[#80ff2c]">*</span>
                  </label>
                  <input
                    id="institution"
                    type="text"
                    placeholder="College / Institution name"
                    {...register('institution')}
                    className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-3 text-sm text-[#f4f4f5] font-sans"
                  />
                  {errors.institution && (
                    <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                      {errors.institution.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contactNumber" className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                    CONTACT NUMBER <span className="text-[#80ff2c]">*</span>
                  </label>
                  <input
                    id="contactNumber"
                    type="tel"
                    placeholder="+91 98765 43210"
                    {...register('contactNumber')}
                    className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-3 text-sm text-[#f4f4f5] font-mono"
                  />
                  {errors.contactNumber && (
                    <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                      {errors.contactNumber.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#27272a] flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleNextStep()}
                  className="btn-brutal px-7 py-3.5 text-xs"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 — Second Page: Category, Events & Games */}
          {currentStep === 2 && (
            <div className="bg-[#17171a] border border-[#27272a] border-t-4 border-t-[#a78bfa] shadow-brutal p-4 sm:p-8 space-y-6 sm:space-y-7">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa]">
                  Page 2 of 3
                </p>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#f4f4f5]">
                  Choose Category &amp; Events
                </h2>
              </div>

              {/* Choose * */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-2.5">
                  Choose <span className="text-[#80ff2c]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setValue('participantCategory', 'student', { shouldValidate: true })
                    }
                    className={`p-4 border text-left transition-colors flex items-center justify-between ${
                      participantCategory === 'student'
                        ? 'bg-[#141a0d] border-[#80ff2c]'
                        : 'bg-[#0a0a0a] border-[#27272a] hover:border-[#a1a1aa]'
                    }`}
                  >
                    <div>
                      <div className="font-display font-bold text-sm text-[#f4f4f5]">Student</div>
                      <div className="font-mono text-xs text-[#80ff2c] mt-0.5">₹50 per event</div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        participantCategory === 'student'
                          ? 'border-[#80ff2c] bg-[#80ff2c] text-[#0a0a0a]'
                          : 'border-[#27272a]'
                      }`}
                    >
                      {participantCategory === 'student' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setValue('participantCategory', 'faculty_or_others', { shouldValidate: true })
                    }
                    className={`p-4 border text-left transition-colors flex items-center justify-between ${
                      participantCategory === 'faculty_or_others'
                        ? 'bg-[#141a0d] border-[#80ff2c]'
                        : 'bg-[#0a0a0a] border-[#27272a] hover:border-[#a1a1aa]'
                    }`}
                  >
                    <div>
                      <div className="font-display font-bold text-sm text-[#f4f4f5]">
                        Faculty or others
                      </div>
                      <div className="font-mono text-xs text-[#a78bfa] mt-0.5">₹150 per event</div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        participantCategory === 'faculty_or_others'
                          ? 'border-[#80ff2c] bg-[#80ff2c] text-[#0a0a0a]'
                          : 'border-[#27272a]'
                      }`}
                    >
                      {participantCategory === 'faculty_or_others' && (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      )}
                    </span>
                  </button>
                </div>
              </div>

              {/* Choose your Events & Games — Day-wise */}
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-mono text-xs uppercase tracking-wider text-[#f4f4f5]">
                    Choose your Events <span className="text-[#80ff2c]">*</span>
                  </label>
                  <span className="font-mono text-xs text-[#a1a1aa]">
                    {totalSelectedCount} selected
                  </span>
                </div>

                {optionsByDay.map(({ group, events: dayEvents, games: dayGames }) => {
                  const isDayOne = group.day === 1;
                  const daySelectedCount =
                    dayEvents.filter(({ option }) => selectedEvents.includes(option.id)).length +
                    dayGames.filter(({ game }) => selectedGames.includes(game.id)).length;

                  return (
                    <div
                      key={`reg-day-${group.day}`}
                      className={`border border-[#27272a] border-t-[3px] bg-[#0a0a0a]/60 ${
                        isDayOne ? 'border-t-[#80ff2c]' : 'border-t-[#a78bfa]'
                      }`}
                    >
                      {/* Day Header */}
                      <div className="px-4 py-3.5 bg-[#111114] border-b border-[#27272a] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`font-display text-[11px] font-extrabold uppercase tracking-[0.08em] px-2.5 py-1 ${
                              isDayOne
                                ? 'bg-[#80ff2c] text-[#0a0a0a]'
                                : 'bg-[#a78bfa] text-[#0a0a0a]'
                            }`}
                          >
                            {group.label}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#f4f4f5]">
                            <CalendarDays
                              className={`w-3.5 h-3.5 ${
                                isDayOne ? 'text-[#80ff2c]' : 'text-[#a78bfa]'
                              }`}
                            />
                            <span>{group.date}</span>
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[#a1a1aa]">
                          {daySelectedCount} selected
                        </span>
                      </div>

                      <div className="p-3.5 sm:p-4 space-y-4">
                        <p className="font-sans text-xs text-[#a1a1aa]">{group.desc}</p>

                        {/* Day Events */}
                        <div className="space-y-2.5">
                          {dayEvents.map(({ option, event }) => {
                            const checked = selectedEvents.includes(option.id);
                            const isHackathon = option.id === HACKATHON_EVENT_ID;
                            const isProjectExpo = option.id === PROJECT_EXPO_EVENT_ID;
                            return (
                              <div key={option.id} className="space-y-2.5">
                                <button
                                  type="button"
                                  onClick={() => toggleOption('selectedEvents', option.id)}
                                  className={`w-full text-left p-3 sm:p-3.5 border transition-colors flex items-start gap-2.5 sm:gap-3 ${
                                    checked
                                      ? 'bg-[#141a0d] border-[#80ff2c]'
                                      : 'bg-[#0a0a0a] border-[#27272a] hover:border-[#a78bfa]'
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 w-5 h-5 border flex-shrink-0 flex items-center justify-center ${
                                      checked
                                        ? 'bg-[#80ff2c] border-[#80ff2c] text-[#0a0a0a]'
                                        : 'bg-[#17171a] border-[#27272a]'
                                    }`}
                                  >
                                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                                        <span className="font-display font-bold text-xs sm:text-sm text-[#f4f4f5] break-words">
                                          {option.label}
                                        </span>
                                        {isHackathon && (
                                          <span className="inline-flex items-center gap-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider px-1.5 sm:px-2 py-0.5 bg-[#17142a] border border-[#a78bfa]/50 text-[#a78bfa]">
                                            <Users className="w-3 h-3" />
                                            <span>Group • Up to 4 Members</span>
                                          </span>
                                        )}
                                        {isProjectExpo && (
                                          <span className="inline-flex items-center gap-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider px-1.5 sm:px-2 py-0.5 bg-[#17142a] border border-[#a78bfa]/50 text-[#a78bfa]">
                                            <Users className="w-3 h-3" />
                                            <span>Team • 2–4 Members</span>
                                          </span>
                                        )}
                                      </div>
                                      <span className="font-mono text-[11px] sm:text-xs text-[#80ff2c] font-semibold flex-shrink-0 whitespace-nowrap">
                                        {isHackathon
                                          ? `₹${HACKATHON_TEAM_FEE} / group`
                                          : isProjectExpo
                                          ? checked
                                            ? `₹${projectExpoFee} (${projectExpoMemberCount} × ₹${PROJECT_EXPO_FEE_PER_HEAD})`
                                            : `₹${PROJECT_EXPO_FEE_PER_HEAD} / head`
                                          : `₹${feePerEvent}`}
                                      </span>
                                    </div>
                                    {event?.time && (
                                      <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#a78bfa]">
                                        <Clock className="w-3 h-3 flex-shrink-0" />
                                        <span>{event.time}</span>
                                      </div>
                                    )}
                                    {option.note && (
                                      <div className="font-sans text-xs text-[#a1a1aa] mt-1">
                                        ({option.note})
                                      </div>
                                    )}
                                  </div>
                                </button>

                                {isHackathon && checked && (
                                  <div className="bg-[#111114] border border-[#80ff2c]/40 p-3 sm:p-4 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#27272a]">
                                      <div className="font-mono text-xs uppercase tracking-wider text-[#80ff2c] flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        <span>Hackathon Group Details (Up to 4 Members)</span>
                                      </div>
                                      <span className="font-mono text-[11px] text-[#a1a1aa]">
                                        ₹{HACKATHON_TEAM_FEE} flat per group
                                      </span>
                                    </div>

                                    <div>
                                      <label
                                        htmlFor="hackathonTeamName"
                                        className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5"
                                      >
                                        Group / Team Name <span className="text-[#80ff2c]">*</span>
                                      </label>
                                      <input
                                        id="hackathonTeamName"
                                        type="text"
                                        placeholder="e.g., Code Breakers"
                                        value={hackathonTeamName ?? ''}
                                        onChange={(e) =>
                                          setValue('hackathonTeamName', e.target.value, {
                                            shouldValidate: true,
                                          })
                                        }
                                        className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-2.5 text-sm text-[#f4f4f5] font-sans"
                                      />
                                      {errors.hackathonTeamName && (
                                        <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                                          {errors.hackathonTeamName.message}
                                        </p>
                                      )}
                                    </div>

                                    {/* Member 1 (auto-filled from Step 1) */}
                                    <div className="bg-[#0a0a0a] border border-[#27272a] p-3 font-mono text-xs space-y-0.5">
                                      <div className="text-[10px] uppercase tracking-wider text-[#a78bfa]">
                                        Member 1 (Team Lead — from Step 1)
                                      </div>
                                      <div className="text-[#f4f4f5] font-semibold">
                                        {leadName || 'Your Name'}
                                      </div>
                                      <div className="text-[#a1a1aa] text-[11px] break-all">
                                        {leadEmail || 'you@example.com'} • {leadPhone || 'Phone'}
                                      </div>
                                    </div>

                                    {/* Members 2, 3, 4 */}
                                    <div className="space-y-3">
                                      {[0, 1, 2].map((memberIdx) => {
                                        const currentMember = hackathonMembers?.[memberIdx] ?? {
                                          name: '',
                                          phone: '',
                                        };
                                        const memberErr = errors.hackathonMembers?.[memberIdx];

                                        const updateMemberField = (
                                          field: 'name' | 'phone',
                                          val: string
                                        ) => {
                                          const base = [0, 1, 2].map((i) => ({
                                            name: hackathonMembers?.[i]?.name ?? '',
                                            phone: hackathonMembers?.[i]?.phone ?? '',
                                          }));
                                          base[memberIdx] = {
                                            ...base[memberIdx],
                                            [field]: val,
                                          };
                                          setValue('hackathonMembers', base, {
                                            shouldValidate: Boolean(errors.hackathonMembers),
                                          });
                                        };

                                        return (
                                          <div
                                            key={`hack-member-${memberIdx}`}
                                            className="bg-[#0a0a0a] border border-[#27272a] p-3.5 space-y-3"
                                          >
                                            <div className="font-mono text-[10px] uppercase tracking-wider text-[#80ff2c]">
                                              Member {memberIdx + 2} Details{' '}
                                              <span className="text-[#a1a1aa]">(Optional)</span>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                              <div>
                                                <input
                                                  type="text"
                                                  placeholder="Full name"
                                                  aria-label={`Member ${memberIdx + 2} full name`}
                                                  value={currentMember.name}
                                                  onChange={(e) =>
                                                    updateMemberField('name', e.target.value)
                                                  }
                                                  className="w-full bg-[#17171a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3 py-2.5 text-sm sm:text-xs text-[#f4f4f5] font-sans"
                                                />
                                                {memberErr?.name && (
                                                  <p className="mt-1 font-mono text-[10px] text-[#f87171]">
                                                    {memberErr.name.message}
                                                  </p>
                                                )}
                                              </div>
                                              <div>
                                                <input
                                                  type="tel"
                                                  placeholder="Phone number"
                                                  aria-label={`Member ${memberIdx + 2} phone`}
                                                  value={currentMember.phone}
                                                  onChange={(e) =>
                                                    updateMemberField('phone', e.target.value)
                                                  }
                                                  className="w-full bg-[#17171a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3 py-2.5 text-sm sm:text-xs text-[#f4f4f5] font-mono"
                                                />
                                                {memberErr?.phone && (
                                                  <p className="mt-1 font-mono text-[10px] text-[#f87171]">
                                                    {memberErr.phone.message}
                                                  </p>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {isProjectExpo && checked && (
                                  <div className="bg-[#111114] border border-[#80ff2c]/40 p-3 sm:p-4 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#27272a]">
                                      <div className="font-mono text-xs uppercase tracking-wider text-[#80ff2c] flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        <span>Project Expo Team (2–4 Members)</span>
                                      </div>
                                      <span className="font-mono text-[11px] text-[#a1a1aa]">
                                        ₹{PROJECT_EXPO_FEE_PER_HEAD} / head ({projectExpoMemberCount} × ₹{PROJECT_EXPO_FEE_PER_HEAD} = ₹{projectExpoFee})
                                      </span>
                                    </div>

                                    <div>
                                      <span className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                                        Project Category <span className="text-[#80ff2c]">*</span>
                                      </span>
                                      <div className="grid grid-cols-2 gap-2.5">
                                        {(
                                          [
                                            { value: 'software', label: 'Software' },
                                            { value: 'hardware', label: 'Hardware' },
                                          ] as const
                                        ).map((option) => {
                                          const selected = projectExpoCategory === option.value;
                                          return (
                                            <button
                                              key={option.value}
                                              type="button"
                                              aria-pressed={selected}
                                              onClick={() =>
                                                setValue('projectExpoCategory', option.value, {
                                                  shouldValidate: true,
                                                })
                                              }
                                              className={`px-3.5 py-2.5 border text-left transition-colors ${
                                                selected
                                                  ? 'bg-[#141a0d] border-[#80ff2c] text-[#80ff2c]'
                                                  : 'bg-[#0a0a0a] border-[#27272a] hover:border-[#80ff2c]/60 text-[#f4f4f5]'
                                              }`}
                                            >
                                              <div className="font-mono text-xs font-bold uppercase tracking-wider">
                                                {option.label}
                                              </div>
                                            </button>
                                          );
                                        })}
                                      </div>
                                      {errors.projectExpoCategory && (
                                        <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                                          {errors.projectExpoCategory.message}
                                        </p>
                                      )}
                                    </div>

                                    <div>
                                      <label
                                        htmlFor="projectExpoTeamName"
                                        className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5"
                                      >
                                        Team / Project Name <span className="text-[#80ff2c]">*</span>
                                      </label>
                                      <input
                                        id="projectExpoTeamName"
                                        type="text"
                                        placeholder="e.g., Smart Campus IoT"
                                        value={projectExpoTeamName ?? ''}
                                        onChange={(e) =>
                                          setValue('projectExpoTeamName', e.target.value, {
                                            shouldValidate: true,
                                          })
                                        }
                                        className="w-full bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3.5 py-2.5 text-sm text-[#f4f4f5] font-sans"
                                      />
                                      {errors.projectExpoTeamName && (
                                        <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                                          {errors.projectExpoTeamName.message}
                                        </p>
                                      )}
                                    </div>

                                    {/* Member 1 (auto-filled from Step 1) */}
                                    <div className="bg-[#0a0a0a] border border-[#27272a] p-3 font-mono text-xs space-y-0.5">
                                      <div className="text-[10px] uppercase tracking-wider text-[#a78bfa]">
                                        Member 1 (Team Lead — from Step 1)
                                      </div>
                                      <div className="text-[#f4f4f5] font-semibold">
                                        {leadName || 'Your Name'}
                                      </div>
                                      <div className="text-[#a1a1aa] text-[11px] break-all">
                                        {leadEmail || 'you@example.com'} • {leadPhone || 'Phone'}
                                      </div>
                                    </div>

                                    {/* Members 2 (required), 3 & 4 (optional) */}
                                    <div className="space-y-3">
                                      {[0, 1, 2].map((memberIdx) => {
                                        const isRequiredMember = memberIdx === 0;
                                        const currentMember = projectExpoMembers?.[memberIdx] ?? {
                                          name: '',
                                          phone: '',
                                        };
                                        const memberErr = errors.projectExpoMembers?.[memberIdx];

                                        const updateMemberField = (
                                          field: 'name' | 'phone',
                                          val: string
                                        ) => {
                                          const base = [0, 1, 2].map((i) => ({
                                            name: projectExpoMembers?.[i]?.name ?? '',
                                            phone: projectExpoMembers?.[i]?.phone ?? '',
                                          }));
                                          base[memberIdx] = {
                                            ...base[memberIdx],
                                            [field]: val,
                                          };
                                          setValue('projectExpoMembers', base, {
                                            shouldValidate: Boolean(errors.projectExpoMembers),
                                          });
                                        };

                                        return (
                                          <div
                                            key={`pe-member-${memberIdx}`}
                                            className="bg-[#0a0a0a] border border-[#27272a] p-3.5 space-y-3"
                                          >
                                            <div className="font-mono text-[10px] uppercase tracking-wider text-[#80ff2c]">
                                              Member {memberIdx + 2} Details{' '}
                                              {isRequiredMember ? (
                                                <span className="text-[#f87171]">* (Required — min 2)</span>
                                              ) : (
                                                <span className="text-[#a1a1aa]">(Optional)</span>
                                              )}
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                              <div>
                                                <input
                                                  type="text"
                                                  placeholder="Full name"
                                                  aria-label={`Project Expo member ${memberIdx + 2} full name`}
                                                  value={currentMember.name}
                                                  onChange={(e) =>
                                                    updateMemberField('name', e.target.value)
                                                  }
                                                  className="w-full bg-[#17171a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3 py-2.5 text-sm sm:text-xs text-[#f4f4f5] font-sans"
                                                />
                                                {memberErr?.name && (
                                                  <p className="mt-1 font-mono text-[10px] text-[#f87171]">
                                                    {memberErr.name.message}
                                                  </p>
                                                )}
                                              </div>
                                              <div>
                                                <input
                                                  type="tel"
                                                  placeholder="Phone number"
                                                  aria-label={`Project Expo member ${memberIdx + 2} phone`}
                                                  value={currentMember.phone}
                                                  onChange={(e) =>
                                                    updateMemberField('phone', e.target.value)
                                                  }
                                                  className="w-full bg-[#17171a] border border-[#27272a] focus:border-[#80ff2c] outline-none px-3 py-2.5 text-sm sm:text-xs text-[#f4f4f5] font-mono"
                                                />
                                                {memberErr?.phone && (
                                                  <p className="mt-1 font-mono text-[10px] text-[#f87171]">
                                                    {memberErr.phone.message}
                                                  </p>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Day Games (e.g., Day 2) */}
                        {dayGames.length > 0 && (
                          <div className="pt-3 border-t border-[#27272a] space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[11px] uppercase tracking-wider text-[#f4f4f5]">
                                Games
                              </span>
                              {dayGames[0]?.event?.time && (
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#a78bfa]">
                                  <Clock className="w-3 h-3" />
                                  <span>{dayGames[0].event.time}</span>
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              {dayGames.map(({ game }) => {
                                const checked = selectedGames.includes(game.id);
                                return (
                                  <button
                                    key={game.id}
                                    type="button"
                                    onClick={() => toggleOption('selectedGames', game.id)}
                                    className={`text-left p-3.5 border transition-colors flex items-center justify-between gap-2 ${
                                      checked
                                        ? 'bg-[#141a0d] border-[#80ff2c]'
                                        : 'bg-[#0a0a0a] border-[#27272a] hover:border-[#a78bfa]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <span
                                        className={`w-5 h-5 border flex-shrink-0 flex items-center justify-center ${
                                          checked
                                            ? 'bg-[#80ff2c] border-[#80ff2c] text-[#0a0a0a]'
                                            : 'bg-[#17171a] border-[#27272a]'
                                        }`}
                                      >
                                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                      </span>
                                      <span className="font-display font-bold text-sm text-[#f4f4f5]">
                                        {game.label}
                                      </span>
                                    </div>
                                    <span className="font-mono text-xs text-[#80ff2c] font-semibold">
                                      ₹{feePerEvent}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {errors.selectedEvents && (
                <p className="font-mono text-xs text-[#f87171]">
                  {errors.selectedEvents.message}
                </p>
              )}

              {/* Registration Fee Details */}
              <div className="bg-[#0a0a0a] border border-[#27272a] p-4 sm:p-5 space-y-2">
                <div className="font-mono text-xs uppercase tracking-wider text-[#a78bfa]">
                  Registration Fee Details
                </div>
                <ul className="font-sans text-xs sm:text-sm text-[#a1a1aa] space-y-1">
                  <li>• For Students: <strong className="text-[#80ff2c]">₹50 per event</strong></li>
                  <li>• For Faculty Members: <strong className="text-[#f4f4f5]">₹150 per event</strong></li>
                  <li>• Hackathon (Up to 4 Members): <strong className="text-[#80ff2c]">₹{HACKATHON_TEAM_FEE} flat per group</strong></li>
                  <li>• Project Expo (2–4 Members): <strong className="text-[#80ff2c]">₹{PROJECT_EXPO_FEE_PER_HEAD} per head</strong></li>
                </ul>
                <p className="font-mono text-[11px] text-[#a1a1aa] pt-1">
                  Individual event fees apply per event. Hackathon is charged once per group. Project Expo charges ₹{PROJECT_EXPO_FEE_PER_HEAD} only for the number of team members entered.
                </p>
                <div className="pt-3 mt-2 border-t border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono text-xs">
                  <span className="text-[#a1a1aa]">
                    Current Total ({feeFormulaText})
                  </span>
                  <span className="font-display font-extrabold text-xl text-[#80ff2c]">
                    ₹{totalAmount}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#27272a] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  className="btn-outline-brutal px-6 py-3.5 text-xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleNextStep()}
                  className="btn-brutal px-7 py-3.5 text-xs"
                >
                  <span>Next: Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Payment & Proof */}
          {currentStep === 3 && (
            <div className="bg-[#17171a] border border-[#27272a] border-t-4 border-t-[#80ff2c] shadow-brutal p-4 sm:p-8 space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa]">
                  Page 3 of 3
                </p>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#f4f4f5]">
                  Payment &amp; Proof Upload
                </h2>
              </div>

              {/* Fee Breakdown + UPI QR */}
              <div className="bg-[#0a0a0a] border border-[#27272a] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#27272a]">
                  <div className="font-mono text-xs text-[#a1a1aa]">
                    {feeFormulaText}
                  </div>
                  <div className="font-display font-extrabold text-2xl text-[#80ff2c]">
                    Total: ₹{totalAmount}
                  </div>
                </div>

                {!UPI_CONFIG.isConfigured && (
                  <div className="p-3 bg-[#17171a] border border-[#facc15]/40 font-mono text-[11px] text-[#facc15]">
                    Placeholder UPI ID (<code className="text-[#f4f4f5]">{UPI_CONFIG.vpa}</code>) is active. Set <code className="text-[#f4f4f5]">VITE_UPI_ID</code> in <code className="text-[#f4f4f5]">.env.local</code> before accepting real payments.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] gap-5 items-center">
                  <div className="bg-white p-3 border-2 border-[#27272a] inline-flex flex-col items-center mx-auto">
                    <QRCodeSVG value={upiUri} size={160} level="M" includeMargin={false} />
                    <span className="mt-2 font-mono text-[11px] font-bold text-[#0a0a0a]">
                      Pay ₹{totalAmount}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa] mb-1">
                        UPI ID ({UPI_CONFIG.payeeName})
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="bg-[#17171a] border border-[#27272a] px-3 py-2 font-mono text-xs text-[#80ff2c] break-all max-w-full">
                          {UPI_CONFIG.vpa}
                        </code>
                        <button
                          type="button"
                          onClick={() => void handleCopyUpi()}
                          className="btn-outline-brutal px-3 py-2 text-xs flex-1 sm:flex-none justify-center"
                        >
                          {copiedUpi ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#80ff2c]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        {isIos ? (
                          <button
                            type="button"
                            onClick={() => setUpiPickerOpen(true)}
                            className="btn-brutal px-4 py-2 text-xs w-full sm:w-auto justify-center"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Open UPI App</span>
                          </button>
                        ) : (
                          <a
                            href={upiUri}
                            className="btn-brutal px-4 py-2 text-xs w-full sm:w-auto justify-center"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Open UPI App</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <p className="font-sans text-xs text-[#a1a1aa]">
                      {isIos ? (
                        <>
                          Tap <strong className="text-[#f4f4f5]">Open UPI App</strong> to choose GPay, PhonePe, Paytm, or BHIM to pay ₹{totalAmount}, then enter your UTR / Transaction ID below.
                        </>
                      ) : (
                        <>
                          Scan the QR code or tap <strong className="text-[#f4f4f5]">Open UPI App</strong> to pay ₹{totalAmount}, then enter your UTR / Transaction ID below.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* UTR / Transaction ID * */}
              <div>
                <label htmlFor="utrNumber" className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-1.5">
                  UPI Transaction / UTR ID <span className="text-[#80ff2c]">*</span>
                </label>
                <input
                  id="utrNumber"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="e.g., 432198765432"
                  {...utrField}
                  onChange={handleUtrChange}
                  onBlur={handleUtrBlur}
                  className={`w-full bg-[#0a0a0a] border outline-none px-3.5 py-3 text-sm text-[#f4f4f5] font-mono uppercase ${
                    errors.utrNumber
                      ? 'border-[#f87171] focus:border-[#f87171]'
                      : 'border-[#27272a] focus:border-[#80ff2c]'
                  }`}
                />
                {errors.utrNumber ? (
                  <p className="mt-1 font-mono text-[11px] text-[#f87171]">
                    {errors.utrNumber.message}
                  </p>
                ) : utrStatus === 'checking' ? (
                  <p className="mt-1 font-mono text-[11px] text-[#a1a1aa]">
                    Checking UTR uniqueness...
                  </p>
                ) : null}
              </div>

              {/* Amount Paid * */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-2">
                  Amount Paid <span className="text-[#80ff2c]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['For Students - ₹50', 'For Faculty - ₹150'] as const).map((optionLabel) => {
                    const selected = amountPaidLabel === optionLabel;
                    return (
                      <button
                        key={optionLabel}
                        type="button"
                        onClick={() =>
                          setValue('amountPaidLabel', optionLabel, { shouldValidate: true })
                        }
                        className={`p-3.5 border text-left transition-colors flex items-center justify-between ${
                          selected
                            ? 'bg-[#141a0d] border-[#80ff2c]'
                            : 'bg-[#0a0a0a] border-[#27272a] hover:border-[#a1a1aa]'
                        }`}
                      >
                        <div>
                          <div className="font-display font-bold text-sm text-[#f4f4f5]">
                            {optionLabel}
                          </div>
                          <div className="font-mono text-[11px] text-[#a1a1aa] mt-0.5">
                            {feeFormulaText} = ₹{totalAmount}
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            selected
                              ? 'border-[#80ff2c] bg-[#80ff2c] text-[#0a0a0a]'
                              : 'border-[#27272a]'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Proof (Required) */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#f4f4f5] mb-2">
                  Payment Proof Screenshot <span className="text-[#80ff2c]">*</span>
                </label>
                <div
                  className={`bg-[#0a0a0a] border p-4 space-y-3 ${
                    proofError ? 'border-[#f87171]' : 'border-[#27272a]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="btn-outline-brutal px-4 py-2.5 text-xs cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>{proofFile ? 'Change Payment Proof' : 'Upload Payment Proof'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProofChange}
                        className="sr-only"
                      />
                    </label>
                    {proofFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setProofFile(null);
                          if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
                          setProofPreviewUrl(null);
                        }}
                        className="font-mono text-xs text-[#f87171] hover:underline"
                      >
                        Remove ({proofFile.name})
                      </button>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-[#a1a1aa]">
                    Accepted formats: JPG, PNG, WebP (max 3 MB).
                  </p>
                  {proofError && (
                    <p className="font-mono text-xs text-[#f87171]">{proofError}</p>
                  )}
                  {proofPreviewUrl && (
                    <img
                      src={proofPreviewUrl}
                      alt="Uploaded payment proof preview"
                      className="max-h-48 border border-[#27272a] object-contain"
                    />
                  )}
                </div>
              </div>

              {submitError && (
                <div className="p-3.5 bg-[#0a0a0a] border border-[#f87171] font-mono text-xs text-[#f87171] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-4 border-t border-[#27272a] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  className="btn-outline-brutal px-6 py-3.5 text-xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-brutal px-8 py-4 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Submit Registration</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* iOS UPI App Picker Sheet (avoids iOS opening WhatsApp by default for upi://) */}
      {upiPickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose UPI App"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={() => setUpiPickerOpen(false)}
            className="fixed inset-0 bg-black/80"
          />
          <div className="relative z-10 w-full sm:max-w-md bg-[#17171a] border border-[#27272a] border-t-4 border-t-[#80ff2c] shadow-brutal-lg p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#27272a]">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
                  Pay ₹{totalAmount} via UPI
                </p>
                <h3 className="font-display font-extrabold text-lg text-[#f4f4f5] mt-0.5">
                  Choose UPI App
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUpiPickerOpen(false)}
                aria-label="Close UPI app picker"
                className="p-2 bg-[#0a0a0a] border border-[#27272a] text-[#a1a1aa] hover:text-[#80ff2c] hover:border-[#80ff2c] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {IOS_UPI_APPS.map((app) => (
                <a
                  key={app.id}
                  href={`${app.schemePrefix}${upiQuery}`}
                  onClick={() => setUpiPickerOpen(false)}
                  className="w-full p-3.5 bg-[#0a0a0a] border border-[#27272a] hover:border-[#80ff2c] flex items-center gap-3 transition-colors"
                >
                  <span
                    className={`w-10 h-10 border flex items-center justify-center font-display font-extrabold text-xs flex-shrink-0 ${app.accentClass}`}
                  >
                    {app.badge}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-sm text-[#f4f4f5]">
                      {app.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#a1a1aa]">
                      {app.subtitle}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#80ff2c] flex-shrink-0" />
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-[#27272a] space-y-2.5">
              <p className="font-mono text-[10px] text-[#a1a1aa] leading-relaxed">
                If an app isn&apos;t installed on your device, copy the UPI ID below or scan the QR code from another phone.
              </p>
              <button
                type="button"
                onClick={() => void handleCopyUpi()}
                className="btn-outline-brutal w-full py-2.5 text-xs justify-center"
              >
                {copiedUpi ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#80ff2c]" />
                    <span>Copied: {UPI_CONFIG.vpa}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy UPI ID ({UPI_CONFIG.vpa})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
