import { describe, expect, it } from 'vitest'
import {
  MAX_BRANCH,
  MAX_PROMPT,
  MAX_REPO,
  badgeMarkdown,
  branchError,
  buildCloneLink,
  formFromQuery,
  gitPageUrl,
  normalizeRepo,
  promptError,
  validateCloneForm,
} from './git-link'

const SITE = 'https://wraithgrid.example.org/'

function errorOf(input: string): string {
  const result = normalizeRepo(input)
  return result.ok ? '' : result.error
}

describe('normalizeRepo', () => {
  it.each([
    'https://github.com/cachewraith/wraithgrid.git',
    'https://github.com/cachewraith/wraithgrid',
    'https://gitlab.com/group/sub/project.git',
    'https://git.example.org:8443/scm/team/repo.git',
    'ssh://git@github.com/owner/repo.git',
    'ssh://git@git.example.org:2222/owner/repo.git',
    'git@github.com:owner/repo.git',
    'git@github.com:owner/repo',
    'deploy@git.example.org:team/repo.git',
  ])('accepts %s as typed', (url) => {
    expect(normalizeRepo(url)).toEqual({ ok: true, repo: url })
  })

  it('trims spaces around the URL', () => {
    expect(normalizeRepo('  https://github.com/a/b.git \n')).toEqual({
      ok: true,
      repo: 'https://github.com/a/b.git',
    })
  })

  it.each([
    ['cachewraith/wraithgrid', 'https://github.com/cachewraith/wraithgrid.git'],
    ['cachewraith/wraithgrid.git', 'https://github.com/cachewraith/wraithgrid.git'],
    ['a-b/c.d_e', 'https://github.com/a-b/c.d_e.git'],
  ])('expands the GitHub shorthand %s', (input, repo) => {
    expect(normalizeRepo(input)).toEqual({ ok: true, repo })
  })

  it.each([
    '',
    '   ',
    'file:///etc/passwd',
    'file://host/repo.git',
    'ext::sh -c touch% /tmp/pwned',
    'ext::ssh',
    'fd::17',
    '-uhttps://github.com/a/b',
    '--upload-pack=touch /tmp/x',
    'http://github.com/a/b.git',
    'https://github.com/a/b c',
    'https://github.com/a/b\n.git',
    'https://github.com/a/\u0000b',
    'https://github.com/a/\u202eb',
    'https://github.com\\a\\b',
    'https://github.com',
    'https://github.com/',
    'https://github.com/a/../../b',
    'https://github.com/a/%2e%2e/b',
    'https://github.com/./a/b',
    'https://user:token@github.com/a/b.git',
    'https://token@github.com/a/b.git',
    'ssh://git:secret@github.com/a/b.git',
    'ssh://-oProxyCommand=touch%20x/a/b',
    'ssh://-oProxyCommand=x@github.com/a/b',
    'ssh://github.com',
    'git@-oProxyCommand=x:a/b',
    'git@github.com:-a/b',
    'git@github.com:',
    'git@github.com:a/../b',
    'github.com/a/b',
    'a/b/c',
    '../a',
    './a',
    'owner/..',
    '-a/b',
    'javascript:alert(1)',
    'C:\\repos\\thing',
    '/home/me/repo',
  ])('refuses %j', (input) => {
    expect(normalizeRepo(input).ok).toBe(false)
  })

  it('refuses URLs over the length limit', () => {
    const long = `https://github.com/a/${'b'.repeat(MAX_REPO)}`
    expect(errorOf(long)).toMatch(/too long/)
    expect(normalizeRepo(`https://github.com/${'b'.repeat(MAX_REPO - 19)}`).ok).toBe(true)
  })

  it('says why for the common mistakes', () => {
    expect(errorOf('')).toBe('Enter a Git repository URL.')
    expect(errorOf('http://x.org/a')).toMatch(/https:\/\//)
    expect(errorOf('https://u:p@x.org/a')).toMatch(/token/)
  })
})

describe('branchError', () => {
  it.each(['', 'main', 'feature/login', 'release-2.5', 'v2.5.0', 'user/fix_1'])(
    'accepts %j',
    (b) => {
      expect(branchError(b)).toBeNull()
    },
  )

  it.each([
    '-f',
    '--orphan',
    '/main',
    'main/',
    'a..b',
    'a//b',
    'a.lock',
    'a.',
    '.hidden',
    'a/.b',
    'a b',
    'a~1',
    'a^',
    'a:b',
    'a?',
    'a*',
    'a[b',
    'a\\b',
    'a@{1}',
    'ä',
    'x'.repeat(MAX_BRANCH + 1),
  ])('refuses %j', (b) => {
    expect(branchError(b)).not.toBeNull()
  })
})

describe('promptError', () => {
  it('allows up to the limit, newlines included', () => {
    expect(promptError('')).toBeNull()
    expect(promptError('Explain auth.\nThen the tests.')).toBeNull()
    expect(promptError('x'.repeat(MAX_PROMPT))).toBeNull()
    expect(promptError('x'.repeat(MAX_PROMPT + 1))).toMatch(/too long/)
  })
})

describe('buildCloneLink', () => {
  it('encodes every value and leaves out empty ones', () => {
    expect(buildCloneLink('https://github.com/a/b.git')).toBe(
      'wraithgrid://clone?repo=https%3A%2F%2Fgithub.com%2Fa%2Fb.git',
    )
    expect(
      buildCloneLink('git@github.com:a/b.git', 'feature/x', 'How does auth work? 100% & more'),
    ).toBe(
      'wraithgrid://clone?repo=git%40github.com%3Aa%2Fb.git&branch=feature%2Fx&prompt=How%20does%20auth%20work%3F%20100%25%20%26%20more',
    )
  })

  it('reads back to the same values', () => {
    const prompt = 'Explain how authentication works in this repo.\nAnd = & + # ✓'
    const url = new URL(buildCloneLink('ssh://git@h.org/a/b.git', 'main', prompt))
    expect(url.protocol).toBe('wraithgrid:')
    expect(url.host).toBe('clone')
    expect(url.searchParams.get('repo')).toBe('ssh://git@h.org/a/b.git')
    expect(url.searchParams.get('branch')).toBe('main')
    expect(url.searchParams.get('prompt')).toBe(prompt)
    expect(decodeURIComponent(url.search.split('prompt=')[1] ?? '')).toBe(prompt)
  })
})

describe('validateCloneForm', () => {
  it('gives the link when every field is valid', () => {
    const result = validateCloneForm({
      repo: ' cachewraith/wraithgrid ',
      branch: ' main ',
      prompt: '  What does it do?\r\n ',
    })
    expect(result).toEqual({
      ok: true,
      repo: 'https://github.com/cachewraith/wraithgrid.git',
      branch: 'main',
      prompt: 'What does it do?',
      link: 'wraithgrid://clone?repo=https%3A%2F%2Fgithub.com%2Fcachewraith%2Fwraithgrid.git&branch=main&prompt=What%20does%20it%20do%3F',
    })
  })

  it('reports every invalid field at once', () => {
    const result = validateCloneForm({
      repo: 'file:///x',
      branch: '-x',
      prompt: 'x'.repeat(MAX_PROMPT + 1),
    })
    expect(result.ok).toBe(false)
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual(['branch', 'prompt', 'repo'])
  })
})

describe('the page’s own query', () => {
  it('prefills the form from ?repo, ?branch and ?prompt', () => {
    expect(formFromQuery('?repo=a%2Fb&branch=dev&prompt=Why%3F+now')).toEqual({
      repo: 'a/b',
      branch: 'dev',
      prompt: 'Why? now',
    })
    expect(formFromQuery('')).toEqual({ repo: '', branch: '', prompt: '' })
  })

  it('caps huge values one past the limit, so the form still says they are too long', () => {
    const form = formFromQuery(`?prompt=${'x'.repeat(MAX_PROMPT * 3)}`)
    expect(form.prompt).toHaveLength(MAX_PROMPT + 1)
    expect(promptError(form.prompt)).not.toBeNull()
  })

  it('builds a page link and a README badge that read back to the same repo', () => {
    const url = gitPageUrl(SITE, 'https://github.com/a/b.git', 'How?')
    expect(url).toBe(`${SITE}git?repo=https%3A%2F%2Fgithub.com%2Fa%2Fb.git&prompt=How%3F`)
    expect(formFromQuery(new URL(url).search)).toEqual({
      repo: 'https://github.com/a/b.git',
      branch: '',
      prompt: 'How?',
    })
    expect(gitPageUrl('https://x.org/site', 'a/b')).toBe('https://x.org/site/git?repo=a%2Fb')
    expect(badgeMarkdown(SITE, 'https://github.com/a/b.git')).toBe(
      `[![Ask about this repo in Wraithgrid](${SITE}badge.svg)](${SITE}git?repo=https%3A%2F%2Fgithub.com%2Fa%2Fb.git)`,
    )
  })
})

describe('normalizeRepo matches what the app accepts', () => {
  it('refuses URLs the app would ignore', () => {
    for (const bad of [
      'https://github.com/o/r?x=1',
      'https://github.com/o/r#x',
      'https://[::1]/o/r',
      'https://h/o/r@x',
      'https://h/o/(r)',
      'https://h/o/r!',
    ])
      expect(normalizeRepo(bad).ok, bad).toBe(false)
  })
  it('refuses a branch the app would drop', () => {
    expect(branchError('a+b')).not.toBeNull()
  })
  it('lower-cases the scheme, as the app needs it', () => {
    expect(normalizeRepo('HTTPS://github.com/o/r.git')).toEqual({
      ok: true,
      repo: 'https://github.com/o/r.git',
    })
  })
})
