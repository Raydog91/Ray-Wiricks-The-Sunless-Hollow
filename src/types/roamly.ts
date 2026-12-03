import type { Timestamp } from 'firebase/firestore';

export type PinCategory =
  | 'landmark'
  | 'architecture'
  | 'park'
  | 'scenic'
  | 'hidden_gem'
  | 'wishlist';

export const PIN_LIMITS = {
  TITLE_MAX: 120,
  NOTES_MAX: 1000,
  LOCATION_MAX: 200,
  DISPLAY_NAME_MAX: 120,
  PHOTO_URL_MAX: 500,
} as const;

export const PIN_CATEGORY_META: Record<
  PinCategory,
  { label: string; color: string; borderColor: string }
> = {
  landmark: {
    label: 'Landmark',
    color: '#F59E0B',
    borderColor: '#78350F',
  },
  architecture: {
    label: 'Architecture',
    color: '#38BDF8',
    borderColor: '#0C4A6E',
  },
  park: {
    label: 'Park & Nature',
    color: '#34D399',
    borderColor: '#064E3B',
  },
  scenic: {
    label: 'Scenic View',
    color: '#FB7185',
    borderColor: '#881337',
  },
  hidden_gem: {
    label: 'Hidden Gem',
    color: '#A78BFA',
    borderColor: '#4C1D95',
  },
  wishlist: {
    label: 'Wish List',
    color: '#FBBF24',
    borderColor: '#713F12',
  },
};

export interface WorldPose {
  x: number; // lat
  y: number; // altitude
  z: number; // lng
  heading: number;
  zoneName: string;
}

export interface PinnedPlace {
  id: string;
  ownerId: string;
  title: string;
  notes: string;
  category: PinCategory;
  locationName: string;
  lat: number;
  lng: number;
  panoId: string;
  heading: number;
  pitch: number;
  zoom: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PinDraft {
  title: string;
  notes: string;
  category: PinCategory;
  locationName: string;
}

export interface WorldDestination {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  vibe: string;
}

export const WORLD_DESTINATIONS: WorldDestination[] = [
  {
    id: 'somerset-pa',
    name: '430 South Edgewood Ave',
    region: 'Somerset, Pennsylvania',
    lat: 39.9985,
    lng: -79.0792,
    vibe: 'Home neighborhood & tree-lined streets',
  },
  {
    id: 'nyc',
    name: 'Manhattan Skyline & Central Park',
    region: 'New York, USA',
    lat: 40.7128,
    lng: -74.0060,
    vibe: 'Skyscrapers & urban avenues',
  },
  {
    id: 'paris',
    name: 'Eiffel Tower & Seine River',
    region: 'Paris, France',
    lat: 48.8584,
    lng: 2.2945,
    vibe: 'Haussmann architecture & monuments',
  },
  {
    id: 'tokyo',
    name: 'Shibuya & Shinjuku',
    region: 'Tokyo, Japan',
    lat: 35.6595,
    lng: 139.7004,
    vibe: 'Neon towers & bustling streets',
  },
  {
    id: 'rome',
    name: 'Colosseum & Ancient Rome',
    region: 'Rome, Italy',
    lat: 41.8902,
    lng: 12.4922,
    vibe: 'Historic ruins & piazzas',
  },
  {
    id: 'sf',
    name: 'Golden Gate Bridge & Bay',
    region: 'San Francisco, USA',
    lat: 37.8199,
    lng: -122.4783,
    vibe: 'Coastal vistas & suspension bridge',
  },
  {
    id: 'london',
    name: 'Westminster & Big Ben',
    region: 'London, UK',
    lat: 51.5007,
    lng: -0.1246,
    vibe: 'Historic royal landmarks & Thames',
  },
];
