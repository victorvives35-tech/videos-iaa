// Series-wide voice casting (ElevenLabs voices). DETECTIVE RIX never changes.
// Supporting characters pick any of the "guest" voices per episode.
export const VOICES = {
  rix:      { voiceId: 'nPczCjzI2devNBz1zQrb', name: 'Brian',  settings: { stability: 0.55, similarity_boost: 0.8, style: 0.35, speed: 1.0 }, pitch: 0.94 },
  // guest voices
  nervous:  { voiceId: 'bIHbv24MWmeRgasZH58o', name: 'Will',   settings: { stability: 0.25, similarity_boost: 0.75, style: 0.7, speed: 1.08 }, pitch: 1.1 },
  trickster:{ voiceId: 'N2lVS1w4EtoT3dr4eOWO', name: 'Callum', settings: { stability: 0.3, similarity_boost: 0.75, style: 0.7, speed: 1.0 }, pitch: 1.0 },
  warrior:  { voiceId: 'SOYHLrjzK2X1ezoPC6cr', name: 'Harry',  settings: { stability: 0.3, similarity_boost: 0.75, style: 0.6, speed: 1.0 }, pitch: 1.0 },
  quirky:   { voiceId: 'FGY2WhTYpPnrIDTdsKH5', name: 'Laura',  settings: { stability: 0.3, similarity_boost: 0.75, style: 0.6, speed: 1.0 }, pitch: 1.05 },
  dull:     { voiceId: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel', settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3, speed: 1.0 }, pitch: 1.0 },
  grandma:  { voiceId: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily',   settings: { stability: 0.35, similarity_boost: 0.75, style: 0.5, speed: 0.98 }, pitch: 0.97 },
};
export const TTS_MODEL = 'eleven_multilingual_v2';
