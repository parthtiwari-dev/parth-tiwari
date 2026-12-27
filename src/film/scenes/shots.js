// The timetable of the film: which shots there are, how long they last and how one becomes the next. Pure data.
export const PPS = 92; // page pixels per second of film
export const SHOTS = [
  { id: 'open', len: 10.5 },
  { id: 'step', len: 1.25 }, // his shoe lands in a puddle, and the next street lies in it
  { id: 'mg', len: 8.6 }, // the launch screen on MG Road: BeatMind. It only stops if the visitor takes the song apart
  { id: 'run', len: 2.9 },
  { id: 'dosa', len: 7.6 },
  { id: 'church', len: 4.4 },
  { id: 'biscuit', len: 3.4 },
  { id: 'cricket', len: 7.2 }, // the ball breaks the wall, his name falls down, the camera goes through the hole
  { id: 'desk', len: 14.0 }, // the ball runs through the machine; morning turns into evening
  { id: 'leave', len: 2.3 },
  { id: 'ride', len: 8.8 }, // the visor opens onto the trees
  { id: 'highway', len: 18.2 }, // one board at a time
  { id: 'light', len: 13.6 }, // red light: the city waits for one yes
  { id: 'fly', len: 7.4 }, // stuck, and the day turns into night
  { id: 'roof', len: 10 }, // midnight
];
export const AT = {};
let end = 0;
for (const s of SHOTS) {
  AT[s.id] = end;
  s.at = end;
  end += s.len;
}
export const LENGTH = end;
export const OUT = 0,
  TUN = 6.2; // the ride starts where the old underpass ended; TUN keeps its own clock running
// How each scene hands over to the next: which way (see MIX_FS), seconds before and after the cut
export const TR = {
  mg: [1, 0.45, 1.15, [0.46, 0.24, 0.3, 1]],
  run: [9, 0.55, 0.55],
  dosa: [3, 0.55, 0.45, [0, 0.1, 0.05, -1]],
  church: [4, 0.35, 0.65],
  biscuit: [5, 0.3, 0.55],
  cricket: [6, 0.3, 0.75],
  leave: [7, 0.55, 0.15],
  ride: [7.2, 0.1, 0.5],
  highway: [3, 0.5, 0.4, [0, -0.08, 0.045, 1]],
  light: [8, 0.9, 0.35, [0.5, 0.56, 0, 0]],
  fly: [9, 1.0, 0.7],
  roof: [10, 0.9, 1.0],
};
export const ASK = AT.dosa + 5.9; // the page waits here for the visitor to delete the line
export const FREEZE = AT.light + 8.2,
  HOLD = 9; // the world stops and waits for a yes; after HOLD seconds Parth says it
export const shotAt = (T) => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (T >= SHOTS[i].at) return SHOTS[i];
  return SHOTS[0];
};
