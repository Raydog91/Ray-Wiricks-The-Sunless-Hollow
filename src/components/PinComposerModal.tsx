import React, { useEffect, useState } from 'react';
import { Compass, Loader2, LogIn, MapPin, X } from 'lucide-react';
import { formatCompassBearing, formatCoordinates } from '../lib/geo';
import {
  PIN_CATEGORY_META,
  PIN_LIMITS,
  type PinCategory,
  type PinDraft,
  type PinnedPlace,
  type WorldPose,
} from '../types/roamly';

interface PinComposerModalProps {
  isOpen: boolean;
  pose: WorldPose | null;
  editingPin: PinnedPlace | null;
  isSignedIn: boolean;
  isSigningIn: boolean;
  onClose: () => void;
  onSave: (draft: PinDraft, editingPinId?: string) => Promise<void>;
  onSignInAndSave: (draft: PinDraft) => Promise<void>;
}

const CATEGORY_KEYS: PinCategory[] = [
  'landmark',
  'architecture',
  'park',
  'scenic',
  'hidden_gem',
  'wishlist',
];

export function PinComposerModal({
  isOpen,
  pose,
  editingPin,
  isSignedIn,
  isSigningIn,
  onClose,
  onSave,
  onSignInAndSave,
}: PinComposerModalProps) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<PinCategory>('landmark');
  const [locationName, setLocationName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingPin) {
      setTitle(editingPin.title);
      setNotes(editingPin.notes);
      setCategory(editingPin.category);
      setLocationName(editingPin.locationName);
    } else if (pose) {
      setTitle('');
      setNotes('');
      setCategory('landmark');
      setLocationName(pose.zoneName);
    }
  }, [editingPin, isOpen, pose]);

  if (!isOpen) return null;

  const activeLat = editingPin ? editingPin.lat : (pose?.x ?? 0);
  const activeLng = editingPin ? editingPin.lng : (pose?.z ?? 0);
  const activeHeading = editingPin ? editingPin.heading : (pose?.heading ?? 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('Please give this pinned discovery a title.');
      return;
    }

    const draft: PinDraft = {
      title: trimmedTitle.slice(0, PIN_LIMITS.TITLE_MAX),
      notes: notes.trim().slice(0, PIN_LIMITS.NOTES_MAX),
      category,
      locationName: (
        locationName.trim() ||
        pose?.zoneName ||
        formatCoordinates(activeLat, activeLng)
      ).slice(0, PIN_LIMITS.LOCATION_MAX),
    };

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      if (!isSignedIn && !editingPin) {
        await onSignInAndSave(draft);
      } else {
        await onSave(draft, editingPin?.id);
      }
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not save this pin. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-composer-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-zinc-950/95 p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="pin-composer-title"
              className="font-display text-lg font-semibold text-zinc-50"
            >
              {editingPin ? 'Edit Pinned Discovery' : 'Pin This Discovery'}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                {formatCompassBearing(activeHeading)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {formatCoordinates(activeLat, activeLng)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pin editor"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="pin-title"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Discovery Title
            </label>
            <input
              id="pin-title"
              type="text"
              autoFocus
              maxLength={PIN_LIMITS.TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scenic plaza with 3D fountain"
              className="w-full rounded-xl border border-white/12 bg-zinc-900/90 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-zinc-300">
              Category
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORY_KEYS.map((key) => {
                const meta = PIN_CATEGORY_META[key];
                const active = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-amber-400/70 bg-amber-500/15 text-zinc-50'
                        : 'border-white/10 bg-zinc-900/70 text-zinc-300 hover:border-white/20 hover:bg-zinc-900'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="truncate">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="pin-location"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Location / Landmark Label
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-zinc-900/90 px-3 py-2 focus-within:border-amber-400">
              <MapPin className="h-4 w-4 shrink-0 text-zinc-400" />
              <input
                id="pin-location"
                type="text"
                maxLength={PIN_LIMITS.LOCATION_MAX}
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="District or landmark"
                className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="pin-notes"
                className="text-xs font-medium text-zinc-300"
              >
                Notes
              </label>
              <span className="font-mono-tabular text-[11px] text-zinc-500">
                {notes.length}/{PIN_LIMITS.NOTES_MAX}
              </span>
            </div>
            <textarea
              id="pin-notes"
              rows={3}
              maxLength={PIN_LIMITS.NOTES_MAX}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What makes this 3D viewpoint special? Architecture details or sights..."
              className="w-full resize-none rounded-xl border border-white/12 bg-zinc-900/90 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {errorMsg}
            </p>
          )}

          {!isSignedIn && !editingPin && (
            <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200">
              Sign in with Google to save this pin and sync your 3D world discoveries across devices.
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/12 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/8 whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isSigningIn}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400 disabled:opacity-60 whitespace-nowrap"
            >
              {(isSubmitting || isSigningIn) && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {!isSignedIn && !editingPin ? (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign in & Save Pin
                </>
              ) : editingPin ? (
                'Save Changes'
              ) : (
                'Save Pin'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
