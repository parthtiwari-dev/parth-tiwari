import type { StaticImageData } from 'next/image';
import beatmindScreen from '@/assets/screenshots/beatmind-arrangement.webp';
import querypilotScreen from '@/assets/screenshots/querypilot-api.webp';
import vividWrong from '@/assets/screenshots/v-wrong.webp';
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
  /** First sentence of the side panel and the project page. */
  line: string;
  broke?: string;
  fixed?: string;
  proof?: string;
  proofNote?: string;
  /** The small lit window. */
  window: StaticImageData;
  /** A real screenshot, never a mock. */
  picture?: { src: StaticImageData; alt: string };
  links: Link[];
};

const ask: Link = { label: 'Ask me about it', href: LINKS.whatsapp };
const code = (repo: string): Link => ({ label: 'See the code', href: `${LINKS.github}/${repo}` });

export const REASONS: Reason[] = ['For money', 'For fun', 'Out of laziness'];

/** Every project, in the order the page shows them. Where each fact comes from: docs/PROJECTS.md */
export const PROJECTS: Project[] = [
  {
    id: 'beatmind',
    slug: 'beatmind',
    name: 'BeatMind',
    kind: 'AI music tool',
    why: 'For money',
    short: 'Pulls a song apart so you can rearrange it.',
    line: 'Splits a song into vocals, drums, bass and the rest, then lets you rearrange it. Built for Stick and Dot, alone, in 24 days.',
    broke: 'The site stayed up. The music pipeline behind it died.',
    fixed: 'I repaired the saving step. Now the site and the pipeline get separate checks.',
    proof: '97.2s to 56.5s',
    proofNote: 'To split one 120 second test track on a faster GPU. Splitting only.',
    window: beatmindWindow,
    picture: { src: beatmindScreen, alt: "BeatMind's real arrangement screen" },
    links: [{ label: 'Try BeatMind', href: 'https://www.beatmind.tech' }],
  },
  {
    id: 'vivid',
    slug: 'vivid',
    name: 'Vivid',
    kind: 'AI storyboard maker',
    why: 'For money',
    short: 'Script in, storyboard out.',
    line: 'Script in, storyboard out. It tries to keep the same face in every shot.',
    broke: 'I made it much faster. It started drawing people twice. Count the potters.',
    fixed: 'I kept the slow one live. Now the people get counted too.',
    proof: '5.90x less GPU time, not shipped',
    proofNote: 'GPU time only, across 42 test shots. Consistent faces are still not solved.',
    window: vividWindow,
    picture: { src: vividWrong, alt: 'A real Vivid test frame in which the same potter appears three times' },
    links: [{ label: 'Try Vivid', href: 'https://vivid-alpha.vercel.app' }],
  },
  {
    id: 'arrivo',
    slug: 'arrivo',
    name: 'Arrivo',
    kind: 'parking app',
    why: 'For money',
    short: 'A parking app. 40 booked at once, 3 spaces left, exactly 3 got in.',
    line: 'A parking app. You book a space before you get there. From an empty folder to a working app in 17 days, with React Native, Expo, Hono and Neon.',
    broke:
      'What if 40 people tap Book in the same second, and only 3 spaces are left? A normal check says yes to all of them.',
    fixed: 'I tested exactly that. 40 bookings at once, 3 spaces left, and exactly 3 went through.',
    proof: '40 at once, 3 got in',
    proofNote: 'It runs on Android phones. It is not in the app stores yet.',
    window: arrivoWindow,
    links: [ask],
  },
  {
    id: 'order',
    slug: 'order-supervisor',
    name: 'Order Supervisor',
    kind: 'AI that handles orders safely',
    why: 'For money',
    short: 'An AI that can suggest what happens to an order, but never gets to decide.',
    line: 'An AI that can suggest what happens to an order, but never gets to decide.',
    window: orderWindow,
    links: [code('order-supervisor')],
  },
  {
    id: 'tabla',
    slug: 'tabla-tuner',
    name: 'Tabla Tuner',
    kind: 'browser tuner for tabla',
    why: 'For fun',
    short: 'I played tabla for ten years and could never tune it. Now my browser can tell me.',
    line: 'I played tabla for ten years and could never tune it. Now my browser can tell me.',
    window: tablaWindow,
    links: [{ label: 'Try it', href: 'https://tabla-tuner.vercel.app' }, code('tabla-tuner')],
  },
  {
    id: 'tathya',
    slug: 'tathya',
    name: 'Tathya',
    kind: "public record of India's government",
    why: 'For fun',
    short: 'Who said what, with sources. You decide.',
    line: "Shows who said what about India's government, with sources, and leaves the verdict to you.",
    broke: 'Summaries like to flatten a disagreement into one answer.',
    fixed: 'So it never gives a verdict. Sources stay apart, and you can open each one.',
    window: tathyaWindow,
    links: [{ label: 'Open Tathya', href: 'https://tathya-1.vercel.app/' }, code('tathya')],
  },
  {
    id: 'medrag',
    slug: 'medrag',
    name: 'MedRAG',
    kind: 'medicine answers with sources',
    why: 'For fun',
    short: 'Answers medicine questions, and refuses without evidence.',
    line: 'Answers medicine questions from FDA and NICE documents, with sources.',
    broke: 'Early answers could sound right without proof.',
    fixed: 'Evidence gets checked first. Too thin? It refuses.',
    proof: '4 of 20 refused',
    proofNote: 'In its final recorded test. Not proof of medical safety.',
    window: medragWindow,
    links: [code('Evidence-Bound-Drug-RAG')],
  },
  {
    id: 'upi',
    slug: 'upi-fraud-engine',
    name: 'UPI Fraud Engine',
    kind: 'payment fraud detection',
    why: 'For fun',
    short: 'Flags only as many payments as a team can review.',
    line: 'Flags only as many payments as a team can really check.',
    broke: 'Two correct precision numbers became one misleading claim.',
    fixed: 'Each number now names its own test, with recall next to it.',
    window: upiWindow,
    links: [code('upi-fraud-engine')],
  },
  {
    id: 'oncoverse',
    slug: 'oncoverse',
    name: 'OncoVerse',
    kind: 'cancer education atlas',
    why: 'For fun',
    short: 'A cancer education atlas, still in progress.',
    line: 'A cancer education atlas, still in progress.',
    window: oncoverseWindow,
    links: [code('oncoverse')],
  },
  {
    id: 'unfold',
    slug: 'unfold',
    name: 'Unfold',
    kind: 'remembers who I talk to',
    why: 'Out of laziness',
    short: 'Remembers who I talk to, and checks my facts.',
    line: 'Remembers every person I talk to, researches them, and drafts what to say. It cannot send anything.',
    broke: 'A draft said “40 people”. The saved fact said 40 bookings.',
    fixed: 'Now a draft with a wrong fact is refused, not corrected quietly.',
    window: unfoldWindow,
    links: [ask],
  },
  {
    id: 'querypilot',
    slug: 'querypilot',
    name: 'QueryPilot',
    kind: 'ask a database in English',
    why: 'Out of laziness',
    short: 'So I can ask a database in English.',
    line: 'Ask a database a question in plain English. Get the answer and the SQL.',
    broke: 'The SQL looked fine. The database disagreed.',
    fixed: 'A failed query goes back once, with the reason.',
    proof: '63 to 67 of 70',
    proofNote: 'Core test queries that ran, before and after correction. Running is not the same as right.',
    window: querypilotWindow,
    picture: { src: querypilotScreen, alt: "QueryPilot's real API page" },
    links: [code('querypilot')],
  },
  {
    id: 'kajupilot',
    slug: 'kajupilot',
    name: 'KajuPilot',
    kind: 'paperwork for a cashew trader',
    why: 'Out of laziness',
    short: 'Runs the paperwork of exactly one cashew trader.',
    line: 'Runs the paperwork of exactly one cashew trader.',
    window: kajupilotWindow,
    links: [code('KajuPIlot')],
  },
  {
    id: 'traffic',
    slug: 'traffic-predictor',
    name: 'Traffic predictor',
    kind: 'Bangalore traffic prediction',
    why: 'Out of laziness',
    short: 'Guesses how many minutes Bangalore will waste today.',
    line: 'Guesses how many minutes Bangalore will waste today.',
    window: trafficWindow,
    links: [code('bangalore-traffic-wasted-time-prediction')],
  },
];

export const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);
