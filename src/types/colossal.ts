export type TerminalTheme = 'amber' | 'green' | 'white' | 'slate';

export interface RoomExit {
  direction: 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW' | 'U' | 'D' | 'IN' | 'OUT';
  targetRoomId: string;
  condition?: (state: ColossalGameState) => boolean;
  blockedMessage?: string;
}

export interface ColossalItem {
  id: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  isTreasure?: boolean;
  value?: number; // Score value when stored in Well House
  portable: boolean;
  initialRoomId: string;
}

export interface ColossalRoom {
  id: string;
  name: string;
  description: string;
  shortDesc?: string;
  isDark?: boolean;
  exits: RoomExit[];
  coordinates: { x: number; y: number; z: number }; // For automap
  zone: 'surface' | 'upper_cave' | 'lower_cave' | 'deep_chasm';
}

export interface ColossalGameState {
  currentRoomId: string;
  inventory: string[]; // item IDs
  itemLocations: Record<string, string>; // itemId -> roomId or 'INVENTORY' or 'DESTROYED'
  lampIsLit: boolean;
  lampOilTurns: number;
  grateUnlocked: boolean;
  bridgeCreated: boolean;
  snakeDrivenAway: boolean;
  vaseIntact: boolean;
  pillowPlaced: boolean;
  giantAsleep: boolean;
  visitedRooms: string[];
  turnsCount: number;
  score: number;
  maxScore: number;
  treasuresDeposited: string[];
  lastSavedAt?: number;
}

export interface LogEntry {
  id: string;
  text: string;
  type: 'prompt' | 'system' | 'room' | 'desc' | 'items' | 'success' | 'warning' | 'error' | 'magic';
}
