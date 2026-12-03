import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  PIN_LIMITS,
  type PinCategory,
  type PinDraft,
  type PinnedPlace,
  type WorldPose,
} from '../types/roamly';

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function sanitizeText(value: string, maxLen: number, fallback = ''): string {
  const trimmed = value.trim();
  if (!trimmed && fallback) return fallback;
  return trimmed.slice(0, maxLen);
}

export function usePinnedPlaces() {
  const { user, isAuthReady, isProfileReady } = useAuth();
  const [pins, setPins] = useState<PinnedPlace[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthReady || !user || !isProfileReady) {
      setPins([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const pinsPath = `users/${user.uid}/pins`;
    const pinsQuery = query(
      collection(db, 'users', user.uid, 'pins'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      pinsQuery,
      (snapshot) => {
        const items: PinnedPlace[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(d.ownerId ?? user.uid),
            title: String(d.title ?? ''),
            notes: String(d.notes ?? ''),
            category: (d.category as PinCategory) ?? 'landmark',
            locationName: String(d.locationName ?? ''),
            lat: Number(d.lat ?? 0),
            lng: Number(d.lng ?? 0),
            panoId: String(d.panoId ?? '3d-map'),
            heading: Number(d.heading ?? 0),
            pitch: Number(d.pitch ?? 0),
            zoom: Number(d.zoom ?? 1),
            createdAt: d.createdAt ?? null,
            updatedAt: d.updatedAt ?? null,
          };
        });
        setPins(items);
        setIsLoading(false);
      },
      (error) => {
        setIsLoading(false);
        handleFirestoreError(error, OperationType.LIST, pinsPath);
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, isProfileReady, user]);

  const createPin = useCallback(
    async (draft: PinDraft, pose: WorldPose): Promise<string | null> => {
      if (!user) return null;

      const pinsPath = `users/${user.uid}/pins`;
      const payload = {
        ownerId: user.uid,
        title: sanitizeText(draft.title, PIN_LIMITS.TITLE_MAX, 'Pinned Spot'),
        notes: sanitizeText(draft.notes, PIN_LIMITS.NOTES_MAX, ''),
        category: draft.category,
        locationName: sanitizeText(
          draft.locationName || pose.zoneName,
          PIN_LIMITS.LOCATION_MAX,
          `${pose.x.toFixed(4)}, ${pose.z.toFixed(4)}`
        ),
        lat: clampNumber(pose.x, -90, 90),
        lng: clampNumber(pose.z, -180, 180),
        panoId: '3d-map',
        heading: clampNumber(pose.heading, 0, 360),
        pitch: 0,
        zoom: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const ref = await addDoc(collection(db, 'users', user.uid, 'pins'), payload);
        return ref.id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, pinsPath);
      }
    },
    [user]
  );

  const updatePin = useCallback(
    async (
      pinId: string,
      updates: {
        title: string;
        notes: string;
        category: PinCategory;
        locationName?: string;
      }
    ): Promise<void> => {
      if (!user) return;
      const pinPath = `users/${user.uid}/pins/${pinId}`;
      const payload: Record<string, unknown> = {
        title: sanitizeText(updates.title, PIN_LIMITS.TITLE_MAX, 'Pinned Spot'),
        notes: sanitizeText(updates.notes, PIN_LIMITS.NOTES_MAX, ''),
        category: updates.category,
        updatedAt: serverTimestamp(),
      };

      if (updates.locationName !== undefined) {
        payload.locationName = sanitizeText(
          updates.locationName,
          PIN_LIMITS.LOCATION_MAX,
          'Pinned Location'
        );
      }

      try {
        await updateDoc(doc(db, 'users', user.uid, 'pins', pinId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, pinPath);
      }
    },
    [user]
  );

  const deletePin = useCallback(
    async (pinId: string): Promise<void> => {
      if (!user) return;
      const pinPath = `users/${user.uid}/pins/${pinId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'pins', pinId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, pinPath);
      }
    },
    [user]
  );

  return {
    pins,
    isLoading,
    createPin,
    updatePin,
    deletePin,
  };
}
