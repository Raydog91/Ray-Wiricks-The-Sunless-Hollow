import { useMemo, useState } from 'react';
import {
  Bookmark,
  Eye,
  Loader2,
  LogIn,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatCompassBearing } from '../lib/geo';
import {
  PIN_CATEGORY_META,
  type PinCategory,
  type PinnedPlace,
} from '../types/roamly';

interface PinsDrawerProps {
  isOpen: boolean;
  isSignedIn: boolean;
  isSigningIn: boolean;
  isLoading: boolean;
  pins: PinnedPlace[];
  selectedPinId: string | null;
  onClose: () => void;
  onSignIn: () => void;
  onTeleportToPin: (pin: PinnedPlace) => void;
  onEditPin: (pin: PinnedPlace) => void;
  onDeletePin: (pinId: string) => Promise<void>;
}

const FILTER_OPTIONS: Array<{ id: 'all' | PinCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'landmark', label: 'Landmark' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'park', label: 'Park' },
  { id: 'scenic', label: 'Scenic' },
  { id: 'hidden_gem', label: 'Hidden Gem' },
  { id: 'wishlist', label: 'Wish List' },
];

export function PinsDrawer({
  isOpen,
  isSignedIn,
  isSigningIn,
  isLoading,
  pins,
  selectedPinId,
  onClose,
  onSignIn,
  onTeleportToPin,
  onEditPin,
  onDeletePin,
}: PinsDrawerProps) {
  const [filterCategory, setFilterCategory] = useState<'all' | PinCategory>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredPins = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return pins.filter((pin) => {
      if (filterCategory !== 'all' && pin.category !== filterCategory) {
        return false;
      }
      if (!q) return true;
      return (
        pin.title.toLowerCase().includes(q) ||
        pin.notes.toLowerCase().includes(q) ||
        pin.locationName.toLowerCase().includes(q)
      );
    });
  }, [filterCategory, pins, searchFilter]);

  if (!isOpen) return null;

  const handleConfirmDelete = async (pinId: string) => {
    setDeletingId(pinId);
    try {
      await onDeletePin(pinId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside
      aria-label="Pinned Discoveries"
      className="pointer-events-auto flex h-full w-full max-w-sm flex-col rounded-2xl border border-white/12 bg-zinc-950/90 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-zinc-50">
            Pinned Discoveries
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            {isSignedIn
              ? `${pins.length} saved ${pins.length === 1 ? 'pin' : 'pins'}`
              : 'Cloud-synced discoveries'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pins drawer"
          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {!isSignedIn ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/10 text-amber-400">
            <Bookmark className="h-5 w-5" />
          </div>
          <h3 className="font-display text-base font-semibold text-zinc-100">
            Sync Your Discoveries
          </h3>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-zinc-400">
            Sign in with Google to save custom 3D world pins and notes across all your devices.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400 disabled:opacity-60 whitespace-nowrap"
          >
            {isSigningIn ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Sign in with Google
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-3 border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-3 py-2 focus-within:border-amber-400/60">
              <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter pins or notes..."
                className="w-full bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
              {searchFilter && (
                <button
                  type="button"
                  onClick={() => setSearchFilter('')}
                  className="text-zinc-400 hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="roamly-scroll flex items-center gap-1.5 overflow-x-auto pb-1">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilterCategory(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filterCategory === opt.id
                      ? 'bg-amber-500 text-zinc-950'
                      : 'bg-zinc-900/80 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="roamly-scroll flex-1 space-y-2.5 overflow-y-auto p-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12 text-zinc-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-amber-400" />
                <span className="text-xs">Loading your saved pins...</span>
              </div>
            ) : filteredPins.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-zinc-300">
                  {pins.length === 0 ? 'No pinned discoveries yet' : 'No matching pins'}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                  {pins.length === 0
                    ? 'Double-click anywhere in the 3D world or click Drop Pin Here to save a spot.'
                    : 'Try clearing your search or category filter.'}
                </p>
              </div>
            ) : (
              filteredPins.map((pin) => {
                const meta = PIN_CATEGORY_META[pin.category];
                const isSelected = pin.id === selectedPinId;
                const isConfirming = confirmDeleteId === pin.id;

                return (
                  <div
                    key={pin.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'border-amber-400/60 bg-amber-500/10'
                        : 'border-white/10 bg-zinc-900/60 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-sm font-semibold text-zinc-100">
                          {pin.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                          <span style={{ color: meta.color }}>{meta.label}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{pin.locationName}</span>
                        </div>
                      </div>
                      <span className="font-mono-tabular shrink-0 text-[11px] text-zinc-500">
                        {formatCompassBearing(pin.heading)}
                      </span>
                    </div>

                    {pin.notes && (
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-zinc-300">
                        {pin.notes}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/8 pt-2.5">
                      <button
                        type="button"
                        onClick={() => onTeleportToPin(pin)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-100 transition-colors hover:bg-amber-500 hover:text-zinc-950 whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Teleport Here
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditPin(pin)}
                          aria-label={`Edit ${pin.title}`}
                          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={deletingId === pin.id}
                              onClick={() => void handleConfirmDelete(pin.id)}
                              className="rounded-lg bg-rose-500/90 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 whitespace-nowrap"
                            >
                              {deletingId === pin.id ? 'Removing...' : 'Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg px-2 py-1 text-[11px] text-zinc-400 hover:text-zinc-200"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(pin.id)}
                            aria-label={`Delete ${pin.title}`}
                            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </aside>
  );
}
