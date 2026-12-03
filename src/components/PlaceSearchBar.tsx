import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Loader2, MapPin, Search, X } from 'lucide-react';

interface PlaceSearchBarProps {
  onSelectDestination: (target: {
    lat: number;
    lng: number;
    label: string;
  }) => void;
  onApiError?: (message: string) => void;
}

export function PlaceSearchBar({
  onSelectDestination,
  onApiError,
}: PlaceSearchBarProps) {
  const placesLib = useMapsLibrary('places');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!placesLib || !debouncedQuery) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;

    if (!sessionTokenRef.current) {
      sessionTokenRef.current = new AutocompleteSessionToken();
    }

    setIsLoading(true);
    AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input: debouncedQuery,
      sessionToken: sessionTokenRef.current,
    })
      .then((res) => {
        if (cancelled) return;
        setSuggestions(res.suggestions ?? []);
        setActiveIndex(-1);
        setIsOpen(true);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setIsLoading(false);
        setSuggestions([]);
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
          onApiError?.('Place search quota reached. Please try again later.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, onApiError, placesLib]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!suggestion.placePrediction) return;
      try {
        setIsLoading(true);
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });

        if (place.location) {
          const label =
            place.displayName ||
            place.formattedAddress ||
            suggestion.placePrediction.text.text;
          onSelectDestination({
            lat: place.location.lat(),
            lng: place.location.lng(),
            label,
          });
          setQuery('');
          setDebouncedQuery('');
          setSuggestions([]);
          setIsOpen(false);
        }
      } catch (err) {
        console.error('Failed to resolve selected place:', err);
        onApiError?.('Unable to load details for that destination.');
      } finally {
        sessionTokenRef.current = null;
        setIsLoading(false);
      }
    },
    [onApiError, onSelectDestination]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      const target = suggestions[activeIndex];
      if (target) void handleSelectSuggestion(target);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex h-10 items-center gap-2.5 rounded-xl border border-white/12 bg-zinc-950/80 px-3.5 shadow-lg backdrop-blur-md transition-colors focus-within:border-amber-400/70">
        {isLoading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-400" />
        ) : (
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen && e.target.value.trim()) setIsOpen(true);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Walk anywhere — city, street, or landmark..."
          aria-label="Search destination to walk"
          className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDebouncedQuery('');
              setSuggestions([]);
              setIsOpen(false);
            }}
            aria-label="Clear search"
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="roamly-scroll absolute left-0 right-0 top-12 z-50 max-h-72 overflow-y-auto rounded-xl border border-white/12 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-xl"
        >
          {suggestions.map((suggestion, idx) => {
            const mainText =
              suggestion.placePrediction?.mainText?.text ||
              suggestion.placePrediction?.text.text ||
              'Unknown place';
            const secondaryText =
              suggestion.placePrediction?.secondaryText?.text || '';

            return (
              <li key={suggestion.placePrediction?.placeId || idx}>
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  onClick={() => void handleSelectSuggestion(suggestion)}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                    idx === activeIndex
                      ? 'bg-amber-500/20 text-zinc-50'
                      : 'text-zinc-200 hover:bg-white/8'
                  }`}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-100">
                      {mainText}
                    </div>
                    {secondaryText && (
                      <div className="truncate text-xs text-zinc-400">
                        {secondaryText}
                      </div>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
