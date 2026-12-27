import { LINKS, SITE } from '@/config/site';
import { factsOf } from '@/lib/project-facts';
import { PROJECTS, REASONS } from '@/data/projects';

/** The whole site in plain text, for AI assistants. Built from the same facts as the pages. */
export async function GET() {
  const groups = REASONS.map((why) => {
    const items = PROJECTS.filter((p) => p.why === why).map((p) => {
      const more = [factsOf(p.slug)?.summary, p.proof && `${p.proof}. ${p.proofNote}`].filter(Boolean).join(' ');
      return `- [${p.name}](${SITE.url}/work/${p.slug}): ${p.line} ${more}`.trimEnd();
    });
    return `## ${why}\n\n${items.join('\n')}`;
  });
  const text = `# ${SITE.title}

> ${SITE.description}

Parth joined Stick and Dot as an intern in March 2026 and was leading its AI music product, BeatMind, by July. Parth is on a contract now and wants a full-time job with one team.

- Book a call: ${LINKS.call}
- WhatsApp: ${LINKS.whatsapp}
- LinkedIn: ${LINKS.linkedin}
- GitHub: ${LINKS.github}
- Resume: ${SITE.url}${LINKS.resume}

${groups.join('\n\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
