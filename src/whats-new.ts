// The "What's new" list on the bot page, read from the public Chat-Bot repo on each visit.
// If GitHub can't be reached, the link already in the HTML stays.

const COMMITS_URL = 'https://api.github.com/repos/SaltyDev531/Chat-Bot/commits?per_page=50'
const SHOWN = 5
// Only commits that start with one of these are listed, e.g. "chat: add !commands".
// "dashboard/bot:" works too. A leading "[PATCH]" is ignored.
const FEATURE = /^(?:\[[^\]]*\]\s*)?(?:dashboard|chat|discord|bot)(?:\/[\w-]+)*:\s*/i

interface Commit {
  html_url: string
  parents: unknown[]
  commit: { message: string; committer: { date: string } }
}

// "[PATCH] dashboard: add roles" reads as "Add roles".
function title(message: string): string {
  const text = message
    .split('\n')[0]
    .replace(FEATURE, '')
    .trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

async function load(list: HTMLElement): Promise<void> {
  const response = await fetch(COMMITS_URL, { headers: { Accept: 'application/vnd.github+json' } })
  if (!response.ok) return

  const commits = ((await response.json()) as Commit[])
    // Merge commits say nothing about the change.
    .filter((c) => c.parents.length < 2 && FEATURE.test(c.commit.message))
    .slice(0, SHOWN)
  if (!commits.length) return

  list.replaceChildren(
    ...commits.map((c) => {
      const item = document.createElement('li')
      item.className = 'rounded-xl border border-slate-800 bg-slate-900/50 p-4'

      const date = document.createElement('time')
      date.dateTime = c.commit.committer.date
      date.className = 'block text-sm text-teal-500'
      date.textContent = new Date(c.commit.committer.date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })

      const link = document.createElement('a')
      link.href = c.html_url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.className = 'text-slate-200 transition-colors hover:text-teal-300'
      // textContent, so a commit message can never add markup to the page.
      link.textContent = title(c.commit.message)

      item.append(date, link)
      return item
    }),
  )
}

const list = document.getElementById('whats-new-list')
if (list) load(list).catch(() => {})
