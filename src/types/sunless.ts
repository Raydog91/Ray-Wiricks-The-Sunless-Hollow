export type TerminalTheme = 'amber' | 'green' | 'cyan' | 'parchment';

export type Direction = 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW' | 'U' | 'D' | 'IN' | 'OUT';

export interface RoomExit {
  direction: Direction;
  label: string; // e.g. "North (Pine Ridge)", "Down (Iron Hatch)"
  targetRoomId: string;
  condition?: (state: SunlessGameState) => boolean;
  blockedMessage?: string;
}

export interface SunlessItem {
  id: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  isRelic?: boolean;
  relicValue?: number; // Score value when stored in Outpost Vault
  portable: boolean;
  initialRoomId: string;
  usableActions?: string[]; // e.g. ["USE", "LIGHT", "PLAY", "STRIKE"]
}

export interface SunlessRoom {
  id: string;
  name: string;
  zone: 'surface' | 'upper_caves' | 'crystal_chasm' | 'deep_vaults';
  description: string;
  shortDesc?: string;
  isDark?: boolean;
  exits: RoomExit[];
  coordinates: { x: number; y: number; level: number }; // For SVG Automap
}

export interface SunlessGameState {
  currentRoomId: string;
  inventory: string[]; // item IDs carried
  itemLocations: Record<string, string>; // itemId -> roomId, or 'INVENTORY', or 'VAULT'
  lanternIsLit: boolean;
  lanternTurnsLeft: number;
  hatchUnlocked: boolean;
  bridgeConstructed: boolean;
  sentinelSoothed: boolean;
  ancientGateUnlocked: boolean;
  constellationAligned: boolean;
  visitedRooms: string[];
  turnsCount: number;
  score: number;
  maxScore: number;
  relicsDeposited: string[];
  lastSavedAt?: number;
}

export interface TerminalLogEntry {
  id: string;
  text: string;
  type: 'banner' | 'prompt' | 'room' | 'desc' | 'items' | 'success' | 'warning' | 'error' | 'relic' | 'magic' | 'system';
}
