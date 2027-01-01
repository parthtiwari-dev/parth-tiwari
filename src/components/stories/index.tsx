import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';

const Arrivo = dynamic(() => import('./Arrivo'));
const BeatMind = dynamic(() => import('./BeatMind'));
const KajuPilot = dynamic(() => import('./KajuPilot'));
const MedRag = dynamic(() => import('./MedRag'));
const OncoVerse = dynamic(() => import('./OncoVerse'));
const OrderSupervisor = dynamic(() => import('./OrderSupervisor'));
const QueryPilot = dynamic(() => import('./QueryPilot'));
const TablaTuner = dynamic(() => import('./TablaTuner'));
const Tathya = dynamic(() => import('./Tathya'));
const Traffic = dynamic(() => import('./Traffic'));
const Unfold = dynamic(() => import('./Unfold'));
const UpiFraud = dynamic(() => import('./UpiFraud'));
const Vivid = dynamic(() => import('./Vivid'));

/** Every project's story, by id. Each one is loaded only when its window is opened. */
export const STORIES: Record<string, ReactNode> = {
  beatmind: <BeatMind />,
  vivid: <Vivid />,
  arrivo: <Arrivo />,
  order: <OrderSupervisor />,
  tabla: <TablaTuner />,
  tathya: <Tathya />,
  medrag: <MedRag />,
  upi: <UpiFraud />,
  oncoverse: <OncoVerse />,
  unfold: <Unfold />,
  querypilot: <QueryPilot />,
  kajupilot: <KajuPilot />,
  traffic: <Traffic />,
};
