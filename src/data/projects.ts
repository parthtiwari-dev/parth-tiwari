import type { StaticImageData } from 'next/image';
import arrivoRoom from '@/assets/rooms/arrivo.webp';
import beatmindRoom from '@/assets/rooms/beatmind.webp';
import kajupilotRoom from '@/assets/rooms/kajupilot.webp';
import medragRoom from '@/assets/rooms/medrag.webp';
import oncoverseRoom from '@/assets/rooms/oncoverse.webp';
import orderRoom from '@/assets/rooms/order.webp';
import querypilotRoom from '@/assets/rooms/querypilot.webp';
import tablaRoom from '@/assets/rooms/tabla.webp';
import tathyaRoom from '@/assets/rooms/tathya.webp';
import trafficRoom from '@/assets/rooms/traffic.webp';
import unfoldRoom from '@/assets/rooms/unfold.webp';
import upiRoom from '@/assets/rooms/upi.webp';
import vividRoom from '@/assets/rooms/vivid.webp';
import arrivoWindow from '@/assets/windows/arrivo.webp';
import beatmindWindow from '@/assets/windows/beatmind.webp';
import kajupilotWindow from '@/assets/windows/kajupilot.webp';
import medragWindow from '@/assets/windows/medrag.webp';
import oncoverseWindow from '@/assets/windows/oncoverse.webp';
import orderWindow from '@/assets/windows/order.webp';
import querypilotWindow from '@/assets/windows/querypilot.webp';
import tablaWindow from '@/assets/windows/tabla.webp';
import tathyaWindow from '@/assets/windows/tathya.webp';
import trafficWindow from '@/assets/windows/traffic.webp';
import unfoldWindow from '@/assets/windows/unfold.webp';
import upiWindow from '@/assets/windows/upi.webp';
import vividWindow from '@/assets/windows/vivid.webp';
import { LINKS } from '@/config/site';

export type Reason = 'For money' | 'For fun' | 'Out of laziness';
export type Link = { label: string; href: string };

export type Project = {
  /** Short name used by the film, its billboards and the side panel. */
  id: string;
  /** Address: /work/slug */
  slug: string;
  name: string;
  /** What it is in a few words, for search results. */
  kind: string;
  why: Reason;
  /** Under the window on the front page. */
  short: string;
  /** First words inside the room. */
  line: string;
  /** Three plain facts a busy visitor looks for. */
  when: string;
  part: string;
  now: string;
  /** The small lit window, and the same painting without its frame for the room behind it. */
  window: StaticImageData;
  room: StaticImageData;
  /** The colours of the room: its dark wall, and the one bright colour its pictures use. */
  wall: string;
  glow: string;
  links: Link[];
};

const code = (repo: string): Link => ({ label: 'See the code', href: `${LINKS.github}/${repo}` });

export const REASONS: Reason[] = ['For money', 'For fun', 'Out of laziness'];

/** Every project, in the order the page shows them. The stories are in components/stories. Where each fact comes from: docs/PROJECTS.md */
export const PROJECTS: Project[] = [
  {
    id: 'beatmind',
    slug: 'beatmind',
    name: 'BeatMind',
    kind: 'AI music tool',
    why: 'For money',
    short: 'Pulls a song apart so you can rearrange it.',
    line: 'Describe a song, or bring one. Take it apart. Build it again your way.',
    when: 'July 2026, in 24 days',
    part: 'All of it, alone',
    now: 'Live. 200+ signed up',
    window: beatmindWindow,
    room: beatmindRoom,
    wall: '#1a1233',
    glow: '#ff86cf',
    links: [{ label: 'Try BeatMind', href: 'https://www.beatmind.tech' }],
  },
  {
    id: 'vivid',
    slug: 'vivid',
    name: 'Vivid',
    kind: 'AI storyboard maker',
    why: 'For money',
    short: 'Script in, storyboard out.',
    line: 'Paste a film script. Get the storyboard.',
    when: '2026, still going',
    part: 'The AI behind it, and its tests',
    now: 'Live to try',
    window: vividWindow,
    room: vividRoom,
    wall: '#0a282b',
    glow: '#ffa36b',
    links: [{ label: 'Try Vivid', href: 'https://vivid-alpha.vercel.app' }],
  },
  {
    id: 'arrivo',
    slug: 'arrivo',
    name: 'Arrivo',
    kind: 'parking app',
    why: 'For money',
    short: 'A parking app. 40 booked at once, 3 spaces left, exactly 3 got in.',
    line: 'Book a parking space before you get there. Your number plate is the ticket.',
    when: 'Since September 2026',
    part: 'All of it, for a client',
    now: 'Runs on Android. Not in the stores yet',
    window: arrivoWindow,
    room: arrivoRoom,
    wall: '#122842',
    glow: '#7ee2a0',
    links: [],
  },
  {
    id: 'order',
    slug: 'order-supervisor',
    name: 'Order Supervisor',
    kind: 'AI that handles orders safely',
    why: 'For money',
    short: 'An AI that can suggest what happens to an order, but never gets to decide.',
    line: 'An AI that looks after an order until it arrives. It can suggest anything. It can’t decide when the order is done.',
    when: 'May 2026, in 4 days',
    part: 'All of it',
    now: 'Open code and a video',
    window: orderWindow,
    room: orderRoom,
    wall: '#33231a',
    glow: '#ff9d66',
    links: [{ label: 'Watch the demo', href: 'https://youtu.be/EsEpL9RYnYY' }, code('order-supervisor')],
  },
  {
    id: 'tabla',
    slug: 'tabla-tuner',
    name: 'Tabla Tuner',
    kind: 'browser tuner for tabla',
    why: 'For fun',
    short: 'I played tabla for ten years and could never tune it. Now my browser can tell me.',
    line: 'I played tabla for ten years and could never tune it. So I built the thing I needed.',
    when: 'September 2026',
    part: 'All of it',
    now: 'Live. Works on your phone',
    window: tablaWindow,
    room: tablaRoom,
    wall: '#330c1c',
    glow: '#ff9a80',
    links: [{ label: 'Tune a tabla', href: 'https://tabla-tuner.vercel.app' }, code('tabla-tuner')],
  },
  {
    id: 'tathya',
    slug: 'tathya',
    name: 'Tathya',
    kind: "public record of India's government",
    why: 'For fun',
    short: 'Who said what, with sources. You decide.',
    line: 'Who said what about India’s government, and where they said it. You decide what’s true.',
    when: 'July 2026',
    part: 'All of it',
    now: 'Live',
    window: tathyaWindow,
    room: tathyaRoom,
    wall: '#17281b',
    glow: '#a5e39a',
    links: [{ label: 'Open Tathya', href: 'https://tathya-1.vercel.app/' }, code('tathya')],
  },
  {
    id: 'medrag',
    slug: 'medrag',
    name: 'MedRAG',
    kind: 'medicine answers with sources',
    why: 'For fun',
    short: 'Answers medicine questions, and refuses without evidence.',
    line: 'Ask about a medicine. It answers from official documents and shows you where, or it says no.',
    when: 'January 2026',
    part: 'All of it',
    now: 'Open code',
    window: medragWindow,
    room: medragRoom,
    wall: '#3a1013',
    glow: '#ffab5e',
    links: [code('Evidence-Bound-Drug-RAG')],
  },
  {
    id: 'upi',
    slug: 'upi-fraud-engine',
    name: 'UPI Fraud Engine',
    kind: 'payment fraud detection',
    why: 'For fun',
    short: 'Flags only as many payments as a team can review.',
    line: 'Finds the payments worth a second look, and only as many as people can really check.',
    when: 'January 2026',
    part: 'All of it',
    now: 'Open code',
    window: upiWindow,
    room: upiRoom,
    wall: '#053437',
    glow: '#7fe8d2',
    links: [code('upi-fraud-engine')],
  },
  {
    id: 'oncoverse',
    slug: 'oncoverse',
    name: 'OncoVerse',
    kind: 'cancer education atlas',
    why: 'For fun',
    short: 'A cancer education atlas, still in progress.',
    line: 'An atlas for families, so they can see a cancer and not only read about it.',
    when: 'May 2026',
    part: 'All of it',
    now: 'In progress. One of five is done',
    window: oncoverseWindow,
    room: oncoverseRoom,
    wall: '#0d2c24',
    glow: '#8fe3b4',
    links: [code('oncoverse')],
  },
  {
    id: 'unfold',
    slug: 'unfold',
    name: 'Unfold',
    kind: 'remembers who I talk to',
    why: 'Out of laziness',
    short: 'Remembers who I talk to, and checks my facts.',
    line: 'Remembers everyone I talk to, and writes the first draft. It can’t send a thing.',
    when: 'Since November 2026',
    part: 'All of it',
    now: 'I use it myself',
    window: unfoldWindow,
    room: unfoldRoom,
    wall: '#421a11',
    glow: '#ff8f78',
    links: [],
  },
  {
    id: 'querypilot',
    slug: 'querypilot',
    name: 'QueryPilot',
    kind: 'ask a database in English',
    why: 'Out of laziness',
    short: 'So I can ask a database in English.',
    line: 'Ask a database a question in English. See the answer, and the exact SQL behind it.',
    when: 'February 2026',
    part: 'All of it',
    now: 'Open code',
    window: querypilotWindow,
    room: querypilotRoom,
    wall: '#2c1408',
    glow: '#ffb27a',
    links: [code('querypilot')],
  },
  {
    id: 'kajupilot',
    slug: 'kajupilot',
    name: 'KajuPilot',
    kind: 'paperwork for a cashew trader',
    why: 'Out of laziness',
    short: 'Runs the paperwork of exactly one cashew trader.',
    line: 'A whole business app, made for exactly one person. He sells cashews.',
    when: 'June 2026, in 4 days',
    part: 'All of it',
    now: 'A private Android app',
    window: kajupilotWindow,
    room: kajupilotRoom,
    wall: '#4b1211',
    glow: '#ffd0a0',
    links: [code('KajuPIlot')],
  },
  {
    id: 'traffic',
    slug: 'traffic-predictor',
    name: 'Traffic predictor',
    kind: 'Bangalore traffic prediction',
    why: 'Out of laziness',
    short: 'Guesses how many minutes Bangalore will waste today.',
    line: 'Guesses how many minutes Bangalore wastes on the road. It taught me more by being wrong.',
    when: 'November 2025',
    part: 'All of it',
    now: 'A lesson I kept',
    window: trafficWindow,
    room: trafficRoom,
    wall: '#1a2338',
    glow: '#ff9a85',
    links: [code('bangalore-traffic-wasted-time-prediction')],
  },
];

export const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);
export const after = (p: Project) => PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
