import { useCallback, useEffect, useRef, useState } from 'react';
import { retroAudio } from '../lib/retroAudio';
import { SUNLESS_ITEMS } from '../lib/sunlessItems';
import { SUNLESS_ROOMS } from '../lib/sunlessRooms';
import type { Direction, SunlessGameState, TerminalLogEntry } from '../types/sunless';

const STORAGE_KEY = 'ray_wirick_sunless_hollows_v1';

const INITIAL_ITEM_LOCATIONS: Record<string, string> = {
  lantern: 'INVENTORY',
  iron_key: 'INVENTORY',
  runic_chime: 'ECHOING_VESTIBULE',
  silver_flute: 'FOSSIL_GALLERY',
  serpent_key: 'SENTINEL_HALL',
  sun_dew: 'LUMINOUS_GROTTO',
  silk_rope: 'BLACKWOOD_RIDGE',
  sunstone_geode: 'CRYSTAL_ALCOVE',
  silver_chalice: 'SUBTERRANEAN_SHORE',
  star_sapphire: 'ASTRONOMER_CRYPT',
  clockwork_gear: 'RUNESMITH_FOUNDRY',
  obsidian_mirror: 'FOSSIL_GALLERY',
  sunless_crown: 'SENTINEL_HALL',
  meteor_ingot: 'RUNESMITH_FOUNDRY',
  amber_fossil: 'COBBLE_SIPHON',
  primordial_core: 'VAULT_OF_ANCIENTS',
};

const INITIAL_STATE: SunlessGameState = {
  currentRoomId: 'OUTPOST',
  inventory: ['lantern', 'iron_key'],
  itemLocations: INITIAL_ITEM_LOCATIONS,
  lanternIsLit: true,
  lanternTurnsLeft: 300,
  hatchUnlocked: false,
  bridgeConstructed: false,
  sentinelSoothed: false,
  ancientGateUnlocked: false,
  constellationAligned: false,
  visitedRooms: ['OUTPOST'],
  turnsCount: 0,
  score: 10, // Starting bonus
  maxScore: 400,
  relicsDeposited: [],
};

let globalLogSequence = 1000;
function generateLogId(prefix: string = 'log'): string {
  globalLogSequence += 1;
  const rand = Math.random().toString(36).substring(2, 9);
  const time = Date.now().toString(36);
  return `${prefix}-${globalLogSequence}-${time}-${rand}`;
}

function createOpeningLog(): TerminalLogEntry[] {
  return [
    {
      id: generateLogId('boot'),
      text: `============================================================
           RAY WIRICK'S THE SUNLESS HOLLOWS
         A Subterranean Text RPG Expedition
        Created & Designed by Ray Wirick
============================================================`,
      type: 'banner',
    },
    {
      id: generateLogId('welcome'),
      text: 'Welcome, explorer, to Ray Wirick’s The Sunless Hollows! An uncharted subterranean labyrinth awaits beneath Blackwood Ridge.',
      type: 'system',
    },
    {
      id: generateLogId('welcome'),
      text: 'Use the RPG choice buttons below or type commands directly into the terminal prompt. Type "HELP" for instructions.',
      type: 'system',
    },
  ];
}

export function useSunlessAdventure() {
  const [state, setState] = useState<SunlessGameState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.currentRoomId && parsed.inventory) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_STATE;
  });

  const [log, setLog] = useState<TerminalLogEntry[]>(() => createOpeningLog());

  const appendLog = useCallback((text: string, type: TerminalLogEntry['type']) => {
    const id = generateLogId('entry');
    setLog((prev) => [...prev, { id, text, type }]);
  }, []);

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Describe current room
  const describeRoom = useCallback(
    (roomId: string, currentState: SunlessGameState) => {
      const room = SUNLESS_ROOMS[roomId];
      if (!room) return;

      const isRoomDark = room.isDark && !currentState.lanternIsLit;
      if (isRoomDark) {
        appendLog('PITCH BLACKNESS', 'room');
        appendLog(
          'It is pitch dark down here! You cannot see your hand in front of your face. If you proceed without light, you will likely tumble into a bottomless pit or jagged crag!',
          'warning'
        );
        return;
      }

      appendLog(`[ ${room.name.toUpperCase()} ]`, 'room');
      const isVisited = currentState.visitedRooms.includes(roomId);
      appendLog(isVisited && room.shortDesc ? room.shortDesc : room.description, 'desc');

      // Items in this room
      const itemsHere = Object.entries(currentState.itemLocations)
        .filter(([, loc]) => loc === roomId)
        .map(([itemId]) => SUNLESS_ITEMS[itemId])
        .filter(Boolean);

      if (itemsHere.length > 0) {
        const itemNames = itemsHere.map((item) => (item.isRelic ? `* RELIC: ${item.shortDesc}` : `- ${item.shortDesc}`));
        appendLog(`You notice lying here:\n${itemNames.join('\n')}`, 'items');
      }

      // Special Room Features & Puzzles
      if (roomId === 'WHISPERING_RIFT_EAST') {
        if (currentState.bridgeConstructed) {
          appendLog('A bridge of solid, shimmering crystal light spans safely across the chasm to the west verge.', 'magic');
        } else {
          appendLog('The gaping abyss prevents crossing to the west. Two runic crystal pylons stand at the edge.', 'warning');
        }
      } else if (roomId === 'SENTINEL_HALL') {
        if (currentState.sentinelSoothed) {
          appendLog('The Clockwork Serpent Sentinel lies curled peacefully in slumber, its ruby eyes closed. Passage to the north is open!', 'success');
        } else {
          appendLog('THE CLOCKWORK SERPENT SENTINEL BARS THE WAY NORTH! Its bronze coils rattle fiercely with hostile steam!', 'warning');
        }
      } else if (roomId === 'OUTPOST') {
        if (currentState.hatchUnlocked) {
          appendLog('The heavy iron floor hatch is unlocked and standing open, revealing a ladder leading down.', 'desc');
        } else {
          appendLog('The heavy iron hatch in the timber floor is locked securely with a black padlock.', 'desc');
        }
        if (currentState.relicsDeposited.length > 0) {
          appendLog(`The brass Relic Vault contains ${currentState.relicsDeposited.length} recovered subterranean relics!`, 'relic');
        }
      } else if (roomId === 'VAULT_ANTECHAMBER') {
        if (currentState.ancientGateUnlocked) {
          appendLog('The monolithic orichalcum double doors are swung open into the Vault of Ancients!', 'magic');
        } else {
          appendLog('The colossal orichalcum gate is locked tight. A serpent-shaped keyhole gleams in the dark.', 'warning');
        }
      }
    },
    [appendLog]
  );

  // Initial description
  const initializedRef = useRef(false);
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      describeRoom(state.currentRoomId, state);
    }
  }, [describeRoom, state]);

  // Turn management & Lantern oil depletion
  const stepTurn = (prevState: SunlessGameState): { turnsCount: number; lanternIsLit: boolean; lanternTurnsLeft: number } => {
    const turnsCount = prevState.turnsCount + 1;
    let lanternTurnsLeft = prevState.lanternTurnsLeft;
    let lanternIsLit = prevState.lanternIsLit;

    if (lanternIsLit) {
      lanternTurnsLeft -= 1;
      if (lanternTurnsLeft === 30) {
        appendLog('Your Aether Lantern’s crystal dust is burning low! You have roughly 30 turns of light remaining.', 'warning');
      } else if (lanternTurnsLeft <= 0) {
        lanternIsLit = false;
        appendLog('Your Aether Lantern splutters and goes out! Total darkness envelops you.', 'error');
        retroAudio.playError();
      }
    }

    return { turnsCount, lanternIsLit, lanternTurnsLeft };
  };

  // Move Direction
  const moveDirection = useCallback(
    (dir: Direction) => {
      retroAudio.playKeyClick();
      const currentRoom = SUNLESS_ROOMS[state.currentRoomId];
      if (!currentRoom) return;

      const exit = currentRoom.exits.find((e) => e.direction === dir);
      if (!exit) {
        appendLog(`You cannot go that way.`, 'error');
        retroAudio.playError();
        return;
      }

      if (exit.condition && !exit.condition(state)) {
        appendLog(exit.blockedMessage || 'The path is blocked.', 'warning');
        retroAudio.playError();
        return;
      }

      const nextRoomId = exit.targetRoomId;
      const turnMetrics = stepTurn(state);

      // Score exploration points for finding new rooms
      let newScore = state.score;
      if (!state.visitedRooms.includes(nextRoomId)) {
        newScore += 5;
        if (SUNLESS_ROOMS[nextRoomId].zone === 'deep_vaults') {
          newScore += 10;
        }
      }

      const nextState: SunlessGameState = {
        ...state,
        ...turnMetrics,
        currentRoomId: nextRoomId,
        score: newScore,
        visitedRooms: state.visitedRooms.includes(nextRoomId) ? state.visitedRooms : [...state.visitedRooms, nextRoomId],
      };

      setState(nextState);
      describeRoom(nextRoomId, nextState);
    },
    [appendLog, describeRoom, state]
  );

  // Take Item
  const takeItem = useCallback(
    (itemId: string) => {
      retroAudio.playKeyClick();
      const item = SUNLESS_ITEMS[itemId];
      if (!item) {
        appendLog(`There is no such item here.`, 'error');
        return;
      }

      if (state.itemLocations[itemId] !== state.currentRoomId) {
        appendLog(`You do not see that here.`, 'error');
        return;
      }

      if (!item.portable) {
        appendLog(`That cannot be picked up.`, 'warning');
        return;
      }

      // Max inventory capacity: 8 items
      if (state.inventory.length >= 8) {
        appendLog(`Your expedition pack is full! (Max 8 items). Drop something first.`, 'warning');
        retroAudio.playError();
        return;
      }

      const nextInventory = [...state.inventory, itemId];
      const nextLocations = { ...state.itemLocations, [itemId]: 'INVENTORY' };
      const turnMetrics = stepTurn(state);

      let newScore = state.score;
      if (item.isRelic) {
        newScore += 5; // Finding relic bonus
        appendLog(`You carefully secure ${item.name}! Take it back to Wirick's Outpost Vault to deposit it for glory.`, 'relic');
        retroAudio.playChime();
      } else {
        appendLog(`Taken: ${item.name}.`, 'success');
      }

      setState((prev) => ({
        ...prev,
        ...turnMetrics,
        inventory: nextInventory,
        itemLocations: nextLocations,
        score: newScore,
      }));
    },
    [appendLog, state]
  );

  // Drop Item
  const dropItem = useCallback(
    (itemId: string) => {
      retroAudio.playKeyClick();
      const item = SUNLESS_ITEMS[itemId];
      if (!item || !state.inventory.includes(itemId)) {
        appendLog(`You are not carrying that.`, 'error');
        return;
      }

      const nextInventory = state.inventory.filter((id) => id !== itemId);
      const nextLocations = { ...state.itemLocations, [itemId]: state.currentRoomId };
      const turnMetrics = stepTurn(state);

      appendLog(`Dropped: ${item.name}.`, 'system');

      setState((prev) => ({
        ...prev,
        ...turnMetrics,
        inventory: nextInventory,
        itemLocations: nextLocations,
      }));
    },
    [appendLog, state]
  );

  // Deposit Relics in Outpost Vault
  const depositRelics = useCallback(() => {
    retroAudio.playKeyClick();
    if (state.currentRoomId !== 'OUTPOST') {
      appendLog('The brass Relic Vault is located at Wirick’s Expedition Outpost on the surface.', 'warning');
      retroAudio.playError();
      return;
    }

    const relicsInPack = state.inventory.filter((id) => SUNLESS_ITEMS[id]?.isRelic);
    if (relicsInPack.length === 0) {
      appendLog('You are not carrying any recovered relics. Explore the deep caverns and bring relics back to the vault!', 'system');
      return;
    }

    let pointsGained = 0;
    const nextLocations = { ...state.itemLocations };
    const nextDeposited = [...state.relicsDeposited];

    relicsInPack.forEach((id) => {
      const item = SUNLESS_ITEMS[id];
      const pts = item.relicValue || 30;
      pointsGained += pts;
      nextLocations[id] = 'VAULT';
      nextDeposited.push(id);
    });

    const nextInventory = state.inventory.filter((id) => !SUNLESS_ITEMS[id]?.isRelic);
    const turnMetrics = stepTurn(state);
    const newScore = state.score + pointsGained;

    appendLog(
      `*** RELIC VAULT DEPOSIT ***\nYou secure ${relicsInPack.length} relic(s) inside the vault, earning +${pointsGained} points! Current Score: ${newScore}/${state.maxScore}.`,
      'relic'
    );
    retroAudio.playRelicScore();

    setState((prev) => ({
      ...prev,
      ...turnMetrics,
      inventory: nextInventory,
      itemLocations: nextLocations,
      relicsDeposited: nextDeposited,
      score: newScore,
    }));
  }, [appendLog, state]);

  // Lantern Toggle
  const toggleLantern = useCallback(() => {
    retroAudio.playKeyClick();
    if (!state.inventory.includes('lantern')) {
      appendLog('You do not have the Aether Lantern.', 'error');
      return;
    }

    if (state.lanternIsLit) {
      appendLog('You extinguish the Aether Lantern. Shadows close in.', 'system');
      setState((prev) => ({ ...prev, lanternIsLit: false }));
    } else {
      if (state.lanternTurnsLeft <= 0) {
        appendLog('The Aether Lantern is completely out of crystal fuel!', 'error');
        retroAudio.playError();
        return;
      }
      appendLog('You strike a spark to the aether crystal wick. The lantern blazes with warm amber light!', 'success');
      setState((prev) => ({ ...prev, lanternIsLit: true }));
      describeRoom(state.currentRoomId, { ...state, lanternIsLit: true });
    }
  }, [appendLog, describeRoom, state]);

  // Strike Runic Chime (Solves Whispering Rift Bridge!)
  const strikeRunicChime = useCallback(() => {
    retroAudio.playKeyClick();
    if (!state.inventory.includes('runic_chime')) {
      appendLog('You do not possess the Silver Runic Chime.', 'error');
      return;
    }

    retroAudio.playChime();
    if (state.currentRoomId === 'WHISPERING_RIFT_EAST' || state.currentRoomId === 'WHISPERING_RIFT_WEST') {
      if (!state.bridgeConstructed) {
        appendLog(
          'You strike the silver runic chime against the stone! A pure celestial chord vibrates across the abyss. The azure crystal pylons begin to glow in harmony, and beams of coherent crystal light bridge the void between east and west!',
          'magic'
        );
        setState((prev) => ({
          ...prev,
          bridgeConstructed: true,
          score: prev.score + 25,
        }));
      } else {
        appendLog('You strike the chime once more. The crystal light bridge rings gently in resonance.', 'magic');
      }
    } else {
      appendLog('The chime rings out with a beautiful, pure musical note that slowly fades into the stone walls.', 'system');
    }
  }, [appendLog, state]);

  // Play Silver Flute (Soothes Serpent Sentinel!)
  const playSilverFlute = useCallback(() => {
    retroAudio.playKeyClick();
    if (!state.inventory.includes('silver_flute')) {
      appendLog('You do not have the Ancient Silver Flute.', 'error');
      return;
    }

    retroAudio.playFluteMelody();
    if (state.currentRoomId === 'SENTINEL_HALL') {
      if (!state.sentinelSoothed) {
        appendLog(
          'You place the silver flute to your lips and play an eerie, ancient lullaby. The Clockwork Serpent Sentinel pauses its hissing, mesmerized. Slowly, its bronze coils loosen and it settles into deep mechanical slumber! The northern gateway is now open!',
          'success'
        );
        setState((prev) => ({
          ...prev,
          sentinelSoothed: true,
          score: prev.score + 35,
        }));
      } else {
        appendLog('You play a calming melody. The mechanical serpent sleeps peacefully, undisturbed.', 'system');
      }
    } else {
      appendLog('You play a gentle, resonant melody on the silver flute. The cavern echoes sweetly.', 'system');
    }
  }, [appendLog, state]);

  // Unlock Outpost Hatch
  const unlockHatch = useCallback(() => {
    retroAudio.playKeyClick();
    if (state.currentRoomId !== 'OUTPOST') {
      appendLog('The hatch is at Wirick’s Expedition Outpost.', 'error');
      return;
    }
    if (state.hatchUnlocked) {
      appendLog('The iron hatch is already unlocked and open.', 'system');
      return;
    }
    if (!state.inventory.includes('iron_key')) {
      appendLog('You need the Heavy Iron Key to unlock the padlock.', 'warning');
      retroAudio.playError();
      return;
    }

    appendLog(
      'You insert the Heavy Iron Key into the padlock. With a heavy clunk, the lock springs open! You heave the iron hatch upward, revealing the vertical shaft into the Sunless Hollows!',
      'success'
    );
    retroAudio.playChime();
    setState((prev) => ({
      ...prev,
      hatchUnlocked: true,
      score: prev.score + 15,
    }));
  }, [appendLog, state]);

  // Unlock Vault Gate
  const unlockVaultGate = useCallback(() => {
    retroAudio.playKeyClick();
    if (state.currentRoomId !== 'VAULT_ANTECHAMBER') {
      appendLog('You are not before the ancient vault gate.', 'error');
      return;
    }
    if (state.ancientGateUnlocked) {
      appendLog('The colossal orichalcum gate is already unlocked.', 'system');
      return;
    }
    if (!state.inventory.includes('serpent_key')) {
      appendLog('The keyhole requires the Bronze Serpent Key.', 'warning');
      retroAudio.playError();
      return;
    }

    appendLog(
      'You slide the Bronze Serpent Key into the serpent mouth keyhole and turn it. Ancient counterweights grind within the stone walls, and the monumental orichalcum doors glide open into the Vault of Ancients!',
      'magic'
    );
    retroAudio.playRelicScore();
    setState((prev) => ({
      ...prev,
      ancientGateUnlocked: true,
      score: prev.score + 40,
    }));
  }, [appendLog, state]);

  // Say Magic Words
  const sayMagicWord = useCallback(
    (word: string) => {
      retroAudio.playKeyClick();
      const normalized = word.trim().toUpperCase();

      if (normalized === 'VALRAX') {
        retroAudio.playMagicWord();
        if (state.currentRoomId === 'OUTPOST') {
          appendLog('You whisper the ancient word "VALRAX". A blinding sphere of azure light engulfs you... Teleporting!', 'magic');
          const nextState: SunlessGameState = { ...state, currentRoomId: 'LUMINOUS_GROTTO' };
          setState(nextState);
          describeRoom('LUMINOUS_GROTTO', nextState);
        } else if (state.currentRoomId === 'LUMINOUS_GROTTO') {
          appendLog('You invoke the word "VALRAX" upon the glowing glyph. The stones flare and whisk you back to the surface!', 'magic');
          const nextState: SunlessGameState = { ...state, currentRoomId: 'OUTPOST' };
          setState(nextState);
          describeRoom('OUTPOST', nextState);
        } else {
          appendLog('A soft whisper echoes through the dark stone: "...valrax... valrax...", but nothing happens here.', 'system');
        }
      } else if (normalized === 'CHROMA') {
        retroAudio.playChime();
        if (state.currentRoomId === 'CRYSTAL_ALCOVE' || state.currentRoomId === 'ASTRONOMER_CRYPT') {
          appendLog('At the word "CHROMA", hidden luminescent star runes flare brightly along the stone arches!', 'magic');
        } else {
          appendLog('A faint shimmer of color ripples across your fingertips and vanishes.', 'system');
        }
      } else {
        appendLog(`You call out "${word}". Only subterranean echoes return.`, 'system');
      }
    },
    [appendLog, describeRoom, state]
  );

  // Natural Command Parser
  const parseCommand = useCallback(
    (input: string) => {
      const trimmed = input.trim();
      if (!trimmed) return;

      appendLog(`> ${trimmed}`, 'prompt');
      const clean = trimmed.toUpperCase();

      // Direction shortcuts
      if (['N', 'NORTH'].includes(clean)) return moveDirection('N');
      if (['S', 'SOUTH'].includes(clean)) return moveDirection('S');
      if (['E', 'EAST'].includes(clean)) return moveDirection('E');
      if (['W', 'WEST'].includes(clean)) return moveDirection('W');
      if (['NE', 'NORTHEAST'].includes(clean)) return moveDirection('NE');
      if (['NW', 'NORTHWEST'].includes(clean)) return moveDirection('NW');
      if (['SE', 'SOUTHEAST'].includes(clean)) return moveDirection('SE');
      if (['SW', 'SOUTHWEST'].includes(clean)) return moveDirection('SW');
      if (['U', 'UP'].includes(clean)) return moveDirection('U');
      if (['D', 'DOWN'].includes(clean)) return moveDirection('D');
      if (['IN', 'ENTER'].includes(clean)) return moveDirection('IN');
      if (['OUT', 'EXIT', 'LEAVE'].includes(clean)) return moveDirection('OUT');

      // Magic words
      if (clean === 'VALRAX') return sayMagicWord('VALRAX');
      if (clean === 'CHROMA') return sayMagicWord('CHROMA');

      // Look / Examine Room
      if (['LOOK', 'L', 'EXAMINE ROOM'].includes(clean)) {
        return describeRoom(state.currentRoomId, state);
      }

      // Inventory
      if (['INVENTORY', 'INV', 'I'].includes(clean)) {
        if (state.inventory.length === 0) {
          return appendLog('Your expedition pack is empty.', 'system');
        }
        const carried = state.inventory.map((id) => SUNLESS_ITEMS[id]?.name || id).join(', ');
        return appendLog(`Carrying: ${carried} (${state.inventory.length}/8 items)`, 'system');
      }

      // Help
      if (['HELP', 'H', 'COMMANDS'].includes(clean)) {
        return appendLog(
          `RAY WIRICK'S EXPLORER COMMAND MANUAL:
- Movement: N, S, E, W, NE, NW, SE, SW, UP, DOWN, IN, OUT
- Actions: TAKE [ITEM], DROP [ITEM], LOOK, INVENTORY
- Tools: LIGHT LAMP, STRIKE CHIME, PLAY FLUTE, UNLOCK HATCH, STORE RELICS
- Magic Words: VALRAX, CHROMA
- Tip: Use the on-screen choice buttons for one-click playing!`,
          'system'
        );
      }

      // Score
      if (['SCORE', 'POINTS'].includes(clean)) {
        return appendLog(
          `Current Score: ${state.score} of ${state.maxScore} points (Turns: ${state.turnsCount}, Relics Deposited: ${state.relicsDeposited.length})`,
          'system'
        );
      }

      // Take / Get
      if (clean.startsWith('TAKE ') || clean.startsWith('GET ') || clean.startsWith('PICK UP ')) {
        const target = clean.replace(/^(TAKE|GET|PICK UP)\s+/, '').toLowerCase();
        // Match item
        const matched = Object.values(SUNLESS_ITEMS).find(
          (i) => i.id.toLowerCase() === target || i.name.toLowerCase().includes(target)
        );
        if (matched) return takeItem(matched.id);
        return appendLog(`You do not see "${target}" here.`, 'error');
      }

      // Drop
      if (clean.startsWith('DROP ') || clean.startsWith('DISCARD ')) {
        const target = clean.replace(/^(DROP|DISCARD)\s+/, '').toLowerCase();
        const matched = Object.values(SUNLESS_ITEMS).find(
          (i) => (i.id.toLowerCase() === target || i.name.toLowerCase().includes(target)) && state.inventory.includes(i.id)
        );
        if (matched) return dropItem(matched.id);
        return appendLog(`You are not carrying "${target}".`, 'error');
      }

      // Light / Lantern
      if (['LIGHT', 'LIGHT LAMP', 'LIGHT LANTERN', 'ON'].includes(clean)) {
        if (state.lanternIsLit) return appendLog('Your Aether Lantern is already glowing.', 'system');
        return toggleLantern();
      }
      if (['EXTINGUISH', 'OFF', 'EXTINGUISH LAMP'].includes(clean)) {
        if (!state.lanternIsLit) return appendLog('Your lantern is already dark.', 'system');
        return toggleLantern();
      }

      // Chime
      if (['CHIME', 'RING CHIME', 'STRIKE CHIME', 'RING'].includes(clean)) {
        return strikeRunicChime();
      }

      // Flute
      if (['FLUTE', 'PLAY FLUTE', 'PLAY'].includes(clean)) {
        return playSilverFlute();
      }

      // Unlock
      if (['UNLOCK', 'UNLOCK HATCH'].includes(clean)) {
        return unlockHatch();
      }
      if (['UNLOCK VAULT', 'UNLOCK GATE'].includes(clean)) {
        return unlockVaultGate();
      }

      // Deposit / Store
      if (['DEPOSIT', 'STORE', 'STORE RELICS', 'VAULT'].includes(clean)) {
        return depositRelics();
      }

      // Fallback
      appendLog(`Command not recognized: "${trimmed}". Type "HELP" or click the RPG choice buttons below.`, 'error');
    },
    [
      appendLog,
      depositRelics,
      describeRoom,
      dropItem,
      moveDirection,
      playSilverFlute,
      sayMagicWord,
      state,
      strikeRunicChime,
      takeItem,
      toggleLantern,
      unlockHatch,
      unlockVaultGate,
    ]
  );

  // Restart
  const restartGame = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(INITIAL_STATE);
    setLog([
      ...createOpeningLog(),
      {
        id: generateLogId('restart'),
        text: '--- EXPEDITION RESTARTED ---',
        type: 'system',
      },
    ]);
    describeRoom('OUTPOST', INITIAL_STATE);
    retroAudio.playChime();
  }, [describeRoom]);

  return {
    state,
    log,
    currentRoom: SUNLESS_ROOMS[state.currentRoomId],
    moveDirection,
    takeItem,
    dropItem,
    depositRelics,
    toggleLantern,
    strikeRunicChime,
    playSilverFlute,
    unlockHatch,
    unlockVaultGate,
    sayMagicWord,
    parseCommand,
    restartGame,
    describeRoom: () => describeRoom(state.currentRoomId, state),
  };
}
