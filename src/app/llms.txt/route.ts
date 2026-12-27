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

- Lives in: Bengaluru, India
- First AI job: March 2026, at Stick and Dot
- Studied: B.Tech in Computer Science (AI and machine learning), IPS Academy, Indore, 2021 to 2025. Post Graduate Program in Data Science, Great Learning, 2025 to 2026
- Works with: Python, TypeScript, FastAPI, Next.js, PostgreSQL, LangGraph, retrieval (vector and BM25), evaluation (RAGAS and own test sets), PyTorch, Diffusers, LoRA, Modal, Docker

## Contact

- Book a call: ${LINKS.call}
- WhatsApp: ${LINKS.whatsapp}
- LinkedIn: ${LINKS.linkedin}
- GitHub: ${LINKS.github}
- Resume: ${SITE.url}${LINKS.resume}

${groups.join('\n\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
