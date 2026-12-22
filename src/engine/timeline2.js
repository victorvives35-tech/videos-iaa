// Narration timeline helpers of the SECOND film (“What Happens When AI Lets Animals Talk?”). Same API as timeline.js.
import { TL } from '../timeline2.gen.js';
import { makeTimeline } from './tlkit.js';
export { TL };
export const { beat, section, at, cue, bs, be } = makeTimeline(TL);
