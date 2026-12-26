import type { ApiBlogPost, Lang } from '../../src/lib/contract'
import { parseMarkdown, plainText, type Block, type Inline } from '../../src/lib/markdown'
import { sized, type Work } from '../../src/lib/projects'
import { company, personById } from '../../src/data/site'

// Plain HTML for the parts of a page that come from the database. The Worker puts it into the
// pre-rendered page (<ServerSlot> in the app), so projects and posts can be read before, and
// without, JavaScript. It carries the same text as the React pages, in simpler markup.

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const lp = (path: string, lang: Lang) => (lang === 'en' ? `/en${path}` : path)
const nameOf = (owner: Work['owner']) => (owner === 'studio' ? company.name : personById(owner).name)

/** Every project as a ruled list of links. */
export const projectsHtml = (work: Work[], lang: Lang) => `<ul class="grid grid-cols-1 gap-x-10 border-b border-line md:grid-cols-2">${work
  .map((w) => `<li class="border-t border-line py-5"><h3 class="font-sans text-lg font-semibold text-foreground"><a href="${esc(lp(`/project/${w.key}`, lang))}" class="underline-offset-4 hover:underline">${esc(w.name)}</a></h3><p class="label mt-1">${esc([w.category, nameOf(w.owner)].filter(Boolean).join(' · '))}</p><p class="mt-2 text-muted-foreground">${esc(w.summary)}</p></li>`)
  .join('')}</ul>`

const labels = {
  cs: { client: 'Klient', field: 'Obor', year: 'Rok', role: 'Role', by: 'Autor', problem: 'Zadání', built: 'Co jsme postavili', how: 'Jak to funguje', results: 'Výsledky', tech: 'Technologie', site: 'Otevřít web', about: 'O projektu', by2: 'Napsal' },
  en: { client: 'Client', field: 'Industry', year: 'Year', role: 'Role', by: 'Made by', problem: 'The challenge', built: 'What we built', how: 'How it works', results: 'Results', tech: 'Technologies', site: 'Visit website', about: 'About the project', by2: 'Written by' },
}

const section = (title: string, body: string) =>
  `<section class="mt-16 border-t border-line pt-10"><h2 class="t-h3 text-foreground">${esc(title)}</h2><div class="mt-6 max-w-[62ch] space-y-5 text-lg leading-[1.6] text-muted-foreground">${body}</div></section>`
const paras = (list: string[]) => list.map((p) => `<p>${esc(p)}</p>`).join('')

/** One case study: the same chapters as ProjectDetail. */
export const projectHtml = (w: Work, lang: Lang) => {
  const t = labels[lang]
  const cs = w.caseStudy
  const facts = [[t.by, nameOf(w.owner)], [t.client, w.client], [t.field, w.field], [t.year, w.year], [t.role, w.role]].filter(([, v]) => v)
  const img = sized(w.image, 1200)
  return `<article class="mt-8"><p class="label">${esc(w.category)}</p>
<h1 class="mt-5 font-display text-[clamp(2.25rem,4.4vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance text-foreground">${esc(w.name)}</h1>
<p class="t-body t-body-lg mt-6 max-w-[48ch] text-muted-foreground">${esc(w.summary)}</p>
<dl class="mt-8 grid max-w-[40rem] grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6">${facts.map(([k, v]) => `<div><dt class="label">${esc(k)}</dt><dd class="mt-1 text-foreground">${esc(v)}</dd></div>`).join('')}</dl>
${w.websiteUrl ? `<p class="mt-8"><a href="${esc(w.websiteUrl)}" rel="noopener" class="font-medium underline underline-offset-4">${esc(t.site)}</a></p>` : ''}
${cs?.problem.length ? section(t.problem, paras(cs.problem)) : ''}
${cs?.built.length ? section(t.built, cs.built.map((b) => `<h3 class="font-sans text-xl font-bold text-foreground">${esc(b.title)}</h3><p>${esc(b.text)}</p>`).join('')) : ''}
${cs?.how ? section(t.how, `<p>${esc(cs.how)}</p>`) : ''}
${cs?.results.length ? section(t.results, `<ul class="space-y-2">${cs.results.map((r) => `<li><strong class="text-foreground">${esc(r.value)}</strong> ${esc(r.label)}</li>`).join('')}</ul>${cs.note ? `<p>${esc(cs.note)}</p>` : ''}`) : ''}
${!cs && w.description && w.description !== w.summary ? section(t.about, `<p>${esc(w.description)}</p>`) : ''}
${w.technologies.length ? section(t.tech, `<p>${esc(w.technologies.join(', '))}</p>`) : ''}
${img ? `<p class="mt-16"><img src="${esc(img)}" alt="${esc(w.title)}" width="1200" height="750" loading="lazy" class="w-full border border-line"></p>` : ''}</article>`
}

/* ---------- blog ---------- */

const day = (iso: string) => iso.slice(0, 10)

export const postsHtml = (posts: ApiBlogPost[], lang: Lang) => `<ol class="border-t border-line">${posts
  .map((p) => `<li class="border-b border-line py-10"><h2 class="font-display text-[1.5rem] font-semibold leading-[1.15] text-foreground"><a href="${esc(lp(`/blog/${p.slug}`, lang))}">${esc(p.title)}</a></h2><p class="mt-3 max-w-[60ch] text-lg text-muted-foreground">${esc(p.excerpt)}</p></li>`)
  .join('')}</ol>`

const inline = (nodes: Inline[]): string =>
  nodes.map((n) => {
    switch (n.t) {
      case 'text': return esc(n.v)
      case 'code': return `<code>${esc(n.v)}</code>`
      case 'strong': return `<strong>${inline(n.c)}</strong>`
      case 'em': return `<em>${inline(n.c)}</em>`
      case 'br': return '<br>'
      case 'img': return `<img src="${esc(n.src)}" alt="${esc(n.alt)}" loading="lazy">`
      case 'link': return `<a href="${esc(n.href)}" class="underline underline-offset-4">${inline(n.c)}</a>`
    }
  }).join('')

const block = (b: Block): string => {
  switch (b.t) {
    case 'h': {
      const tag = `h${Math.min(4, Math.max(2, b.level))}`
      return `<${tag} id="${esc(b.id)}" class="mt-12 font-display text-[1.5rem] font-semibold text-foreground">${inline(b.c)}</${tag}>`
    }
    case 'p': return `<p class="mt-6">${inline(b.c)}</p>`
    case 'ul': return `<ul class="mt-6 list-disc pl-6">${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`
    case 'ol': return `<ol class="mt-6 list-decimal pl-6" start="${Number(b.start) || 1}">${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ol>`
    case 'code': return `<pre class="mt-8 overflow-x-auto border border-line bg-card p-5"><code>${esc(b.v)}</code></pre>`
    case 'quote': return `<blockquote class="mt-8 border-l-2 pl-6">${b.c.map(block).join('')}</blockquote>`
    case 'hr': return '<hr class="mt-12">'
    case 'img': return `<p class="mt-8"><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy"></p>`
  }
}

export const postHtml = (p: ApiBlogPost, lang: Lang) => {
  const published = p.publishedAt ?? p.createdAt
  return `<article class="mt-10"><p class="label"><time datetime="${esc(published)}">${day(published)}</time> · ${labels[lang].by2} ${esc(personById(p.author).name)}</p>
<h1 class="mt-5 max-w-[22ch] font-display text-[clamp(2.25rem,4.6vw,4rem)] font-semibold leading-[1.04] text-foreground">${esc(p.title)}</h1>
${p.excerpt ? `<p class="mt-6 max-w-[52ch] text-xl text-muted-foreground">${esc(p.excerpt)}</p>` : ''}
<div class="mt-14 max-w-[68ch] text-lg leading-[1.6]">${parseMarkdown(p.body ?? '').map(block).join('\n')}</div></article>`
}

/** Text for a description when a post has no excerpt. */
export const textOf = (markdown: string) =>
  parseMarkdown(markdown).map((b) => (b.t === 'p' ? plainText(b.c) : '')).filter(Boolean).join(' ')
