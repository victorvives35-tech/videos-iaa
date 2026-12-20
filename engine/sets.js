// Reusable locations. Each set is a function (S) => { group, background, fog?, reset?(t), ...handles }
// Add new sets in engine/sets/ and register them here; episodes pick them by name in shots.js.
import { studio } from './sets/studio.js';
import { office } from './sets/office.js';
import { bathroom } from './sets/bathroom.js';
import { backyard } from './sets/backyard.js';
import { alley } from './sets/alley.js';
export const SETS = { studio, office, bathroom, backyard, alley };
