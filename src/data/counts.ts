import { garticData } from './gartic';
import { guessBuildData } from './guess-build';

/** Word totals shown around the site, all from the cleaned lists. */
export function siteCounts() {
  const gartic = Object.values(garticData()).reduce((sum, l) => sum + l.words.length, 0);
  const guessBuild = guessBuildData().words.length;
  const total = gartic + guessBuild;
  return { gartic, guessBuild, total, thousands: Math.floor(total / 1000) * 1000 };
}
