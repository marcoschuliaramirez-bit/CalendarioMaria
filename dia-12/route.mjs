export const GOAL = 1000;
export const SPEED = [10.5, 13, 16, 18];
export const pace = distance => SPEED[Math.min(3, Math.floor(distance / 250))];
export const progressKey = 'adviento-prueba:adviento-key-2';
export function route() {
  const events = [];
  for (let z = 42, row = 0; z < GOAL - 52; row++) {
    const lane = (row * 2 + Math.floor(row / 4)) % 3 - 1;
    const type = ['train', 'jump', 'slide', 'wagon'][row % 4];
    events.push({ z, lane, type });
    if (z > 500) events.push({ z, lane: lane === 1 ? -1 : lane + 1, type: row % 2 ? 'jump' : 'slide' });
    const safe = [-1, 0, 1].find(l => !events.some(e => e.z === z && e.lane === l));
    for (let n = 0; n < 4; n++) events.push({ z: z - 10 + 3 * n, lane: safe, type: 'coin' });
    z += z < 250 ? 38 : z < 500 ? 33 : 29;
  }
  return events.sort((a,b) => a.z-b.z);
}
export function clears(type, height, sliding) {
  return (type === 'jump' && height > .72) || (type === 'slide' && sliding && height < .35);
}
export function claim(storage, distance) {
  if (distance < GOAL) return false;
  storage.setItem(progressKey, '1');
  return storage.getItem(progressKey) === '1';
}
