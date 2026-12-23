export const SHOWROOM_ENTRANCE_SESSION_KEY = 'ratan_impex_3d_door_entrance_v1';

export function hasSeenShowroomEntrance(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SHOWROOM_ENTRANCE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markShowroomEntranceSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SHOWROOM_ENTRANCE_SESSION_KEY, '1');
  } catch {
    // Ignore storage privacy restrictions
  }
}
