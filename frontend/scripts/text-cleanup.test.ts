import assert from 'node:assert/strict'
import Module from 'node:module'
import test from 'node:test'
import type React from 'react'
import type { Portfolio, ResumeAnalysis } from '../src/types/portfolio'
import { DEMO_RESUME, makeDemoPortfolio } from '../src/lib/demo-portfolio'
import { cardText, clampText, cleanParagraph, cleanTitle, isRecordText, polishPortfolio, preparePortfolio } from '../src/components/portfolio/shared'

// next/font/google only works inside the Next.js compiler; stub it so templates render under tsx.
const moduleWithLoad = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown }
const originalLoad = moduleWithLoad._load
moduleWithLoad._load = function (request: string, ...rest: unknown[]) {
  if (request === 'next/font/google') {
    return new Proxy({}, { get: () => () => ({ className: 'font-stub', variable: 'font-stub-var', style: { fontFamily: 'serif' } }) })
  }
  return originalLoad.call(this, request, ...rest)
}

async function render(portfolio: Portfolio): Promise<string> {
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { default: TemplateFactory } = await import('../src/components/portfolio/TemplateFactory')
  return renderToString(createElement(TemplateFactory as React.ComponentType<{ portfolio: Portfolio }>, { portfolio }))
}
const visible = (html: string) => html.replace(/<(style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&')
const h1Count = (html: string) => html.match(/<h1[\s>]/g)?.length ?? 0
const polish = (analysis: ResumeAnalysis) => polishPortfolio(preparePortfolio(makeDemoPortfolio('nebula', 'dark', analysis)))

test('cleanTitle: whitespace, bullets, trailing punctuation, ALL CAPS to Title Case, acronyms kept', () => {
  const cases: Array<[string, string]> = [
    ['  Job   Portal.  ', 'Job Portal'],
    ['• SOFT   SKILLS: ', 'Soft Skills'],
    ['- Ledger API –', 'Ledger API'],
    ['AI CHATBOT USING AWS AND LLM APIS', 'AI Chatbot using AWS and LLM APIs'],
    ['B.TECH IN COMPUTER SCIENCE', 'B.Tech in Computer Science'],
    ['UI/UX DESIGN FOR THE WEB', 'UI/UX Design for the Web'],
    ['MCA STUDENT', 'MCA Student'],
    ['HTML CSS SQL', 'HTML CSS SQL'],
    ['THE JOB PORTAL', 'The Job Portal'], // a small word still gets a capital when it comes first
    // Left alone: already mixed case, or three letters or fewer.
    ['iPhone app', 'iPhone app'],
    ['PortfolioForge', 'PortfolioForge'],
    ['AWS', 'AWS'],
    ['C++', 'C++'],
    // A sentence fragment used as a title gets its first capital.
    ['questions in Tamil or English', 'Questions in Tamil or English'],
  ]
  for (const [input, expected] of cases) assert.equal(cleanTitle(input), expected, input)
})

test('cleanTitle: placeholders and empty values become an empty string', () => {
  for (const junk of ['TITLE', 'Title', 'Project Title', 'project name', 'Untitled', 'Untitled Project', 'N/A', 'n/a', 'lorem ipsum', 'Lorem ipsum dolor sit amet', 'TBD', '', '   ', '•', '—', 'null', null, undefined]) {
    assert.equal(cleanTitle(junk), '', String(junk))
  }
})

test('cleanParagraph: collapses whitespace and bullets, fixes shouting, keeps normal text', () => {
  assert.equal(cleanParagraph('Line one\n\n  •  point   • two'), 'Line one point two')
  assert.equal(cleanParagraph('THIS IS ALL SHOUTED. AND USES AWS TOO.'), 'This is all shouted. And uses AWS too.')
  // A shouted run inside normal text is lowered; the mixed-case words after it are untouched.
  assert.equal(
    cleanParagraph('BRINGING THIRUKKURAL TO LIFE – THROUGH AI (AWS CHATBOT PROJECT) Duration – 20 days. Developed a chatbot.'),
    'Bringing thirukkural to life – through AI (AWS chatbot project) Duration – 20 days. Developed a chatbot.'
  )
  assert.equal(cleanParagraph('TITLE– JOB PORTAL SYSTEM built with Next.js'), 'Job portal system built with Next.js', 'leading field label removed')
  const normal = 'Built with React and AWS Lambda. Cut API latency by 30%.'
  assert.equal(cleanParagraph(normal), normal)
  assert.equal(cleanParagraph('Uses AWS S3 and EC2'), 'Uses AWS S3 and EC2', 'two acronyms in a row are not a shouted run')
  for (const junk of ['n/a', 'N/A', 'TBD', 'lorem ipsum dolor', '—', '•  •', '', null, undefined]) assert.equal(cleanParagraph(junk), '', String(junk))
})

test('clampText: ends on a sentence or a whole word, never mid-word, and leaves short text alone', () => {
  assert.equal(clampText('short', 10), 'short')
  assert.equal(clampText('exactly ten', 11), 'exactly ten')
  assert.equal(clampText('One two three four five six seven eight nine ten.', 20), 'One two three four…')
  assert.equal(clampText('First sentence here. Second sentence is much longer than that.', 30), 'First sentence here.', 'a full sentence needs no ellipsis')
  assert.equal(clampText('Hi. This second sentence runs on for quite a long while here', 40), 'Hi. This second sentence runs on for…', 'an early sentence end is not used')
  assert.equal(clampText('ends with a comma, and then more words follow', 19), 'ends with a comma…', 'no punctuation before the ellipsis')
  assert.equal(clampText('Supercalifragilistic', 10), 'Supercali…', 'a single word longer than the limit is the only mid-word cut')

  const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(' ')
  for (const max of [20, 57, 140, 220]) {
    const out = clampText(long, max)
    assert.ok(out.length <= max + 1, `within ${max}`)
    assert.ok(long.startsWith(out.slice(0, -1)) && /word\d+…$/.test(out), 'whole words only')
    assert.equal(long[out.length - 1], ' ', 'the cut falls on a space')
  }
  assert.equal(cardText('x '.repeat(200)).length <= 141, true)
})

const D1 = 'BRINGING THIRUKKURAL TO LIFE – THROUGH AI (AWS CHATBOT PROJECT) Duration – 20 days Abstract – Developed a conversational chatbot that helps users explore Thirukkural by asking questions.'
const project = (name: string, description: string | null) => ({ name, description, technologies: [], url: null, github: null })

test('projects: placeholder titles are replaced from the description; projects with no usable text are hidden', () => {
  const data = polish({
    ...DEMO_RESUME,
    projects: [project('TITLE', D1), project('Project Title', null), project('Untitled', 'n/a'), project('JOB PORTAL SYSTEM', 'A responsive job portal.'), project('Ledger', null), project('Heading', 'Tracks book loans for a library.')],
  })
  assert.deepEqual(
    data.projects.map((p) => p.name),
    ['Bringing Thirukkural to Life', 'Job Portal System', 'Ledger', 'Tracks book loans for a library']
  )
  assert.match(data.projects[0].description!, /^Bringing thirukkural to life/)
  assert.equal(data.projects[2].description, null)
  assert.ok(data.sections.includes('projects'))

  const none = polish({ ...DEMO_RESUME, projects: [project('TITLE', null), project('Untitled', 'N/A')] })
  assert.deepEqual(none.projects, [])
  assert.ok(!none.sections.includes('projects'), 'a section left with no projects is dropped')
})

const GOOD = 'MCA student passionate about AI and cloud. Hands-on experience integrating LLM APIs and deploying web applications.'
const EDUCATION = 'Master of Computer Applications 2025 - 2027 Karpagam Academy of Higher Education, Coimbatore CGPA - 7.1 Bachelor of Computer Applications National College, Trichy CGPA - 7.13'

test('summary: cut where it runs into other resume sections, capped at 600, with a 220-character bio', () => {
  const data = polish({ ...DEMO_RESUME, professional: { headline: 'FULL STACK DEVELOPER', summary: `${GOOD} EDUCATIONAL QUALIFICATIONS ${EDUCATION}` } })
  assert.equal(data.summary, GOOD)
  assert.equal(data.headline, 'Full Stack Developer')
  assert.equal(data.bio, GOOD, 'short enough to be the bio as well')

  const long = polish({ ...DEMO_RESUME, professional: { headline: null, summary: 'I build reliable web products for small teams. '.repeat(30) } })
  assert.ok(long.summary!.length <= 600 && long.summary!.endsWith('teams.'))
  assert.ok(long.bio!.length <= 220 && long.bio!.endsWith('teams.'))
  assert.ok(long.bio!.length < long.summary!.length)
})

test('summary: education or declaration text is not shown as the about text', () => {
  assert.equal(isRecordText(EDUCATION), true)
  assert.equal(isRecordText('I hereby declare that the above details are true to the best of my knowledge.'), true)
  assert.equal(isRecordText('I hold a degree from Anna University and build web apps.'), false)
  assert.equal(isRecordText(GOOD), false)

  // With a headline and a job, those stand in.
  const withJob = polish({ ...DEMO_RESUME, professional: { headline: 'Full-stack engineer', summary: EDUCATION } })
  assert.equal(withJob.summary, 'Full-stack engineer. Currently Software Engineer at Acme Technologies.')
  assert.ok(withJob.sections.includes('about'))

  // With nothing to stand in, there is no about section at all.
  const bare = polish({ ...DEMO_RESUME, experience: [], professional: { headline: null, summary: `EDUCATIONAL QUALIFICATIONS ${EDUCATION}` } })
  assert.equal(bare.summary, null)
  assert.equal(bare.bio, null)
  assert.ok(!bare.sections.includes('about'))
})

const MESSY: ResumeAnalysis = {
  ...DEMO_RESUME,
  professional: { headline: 'MCA STUDENT', summary: `${GOOD} EDUCATIONAL QUALIFICATIONS ${EDUCATION}` },
  projects: [project('TITLE', D1), project('TITLE', null), project('questions in Tamil or English. The bot responds', 'x'.repeat(30) + ' word'.repeat(60))],
}

for (const template of ['nebula', 'crimson'] as const) {
  test(`${template}: messy text renders cleaned, with one h1, for both modes; demo data is unchanged`, async () => {
    for (const mode of ['dark', 'light'] as const) {
      const html = await render(makeDemoPortfolio(template, mode, MESSY))
      const seen = visible(html)
      assert.equal(h1Count(html), 1)
      assert.doesNotMatch(seen, /\bnull\b|\bundefined\b/)
      assert.doesNotMatch(seen, /TITLE|EDUCATIONAL QUALIFICATIONS|CGPA|BRINGING THIRUKKURAL/)
      assert.match(seen, /Bringing Thirukkural to Life/)
      assert.match(seen, /Questions in Tamil or English/)
      assert.match(seen, /MCA Student/)
      assert.equal(html.match(/<h3/g)?.length, html.match(/<h3[^>]*>[^<]/g)?.length, 'no empty card heading')
      // The long description is cut on a word boundary with an ellipsis.
      assert.match(seen, /( word)+…/)
      assert.ok(!seen.includes(' word'.repeat(40)), 'card description is clamped')
    }
    const demo = visible(await render(makeDemoPortfolio(template)))
    for (const kept of ['Priya Sharma', 'Full-stack engineer', 'Engineer who builds reliable web products with TypeScript and PostgreSQL.', 'Ledger', 'Double-entry bookkeeping API.', 'PortfolioForge']) {
      assert.ok(demo.includes(kept), `clean demo text changed: ${kept}`)
    }
  })
}
