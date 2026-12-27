import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** The longer, checked facts of a project, from content/projects. Read while the site is built. */
export type Facts = {
  summary: string;
  whatItIs: string[];
  problem: string[];
  architecture: { decision: string; paragraphs: string[] };
  stack: string[];
};

export function factsOf(slug: string): Facts | null {
  const file = path.join(process.cwd(), 'content/projects', `${slug}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Facts) : null;
}
