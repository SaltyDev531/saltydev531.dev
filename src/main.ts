// USED FOR CODE TO RUN ON THE HOMEPAGE

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

const navLinks = document.querySelectorAll<HTMLAnchorElement>('header nav a[href^="#"]')
const sections = [...navLinks]
  .map((a) => document.querySelector<HTMLElement>(a.getAttribute('href')!))
  .filter((s): s is HTMLElement => s !== null)

if (sections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        navLinks.forEach((a) => {
          const active = a.getAttribute('href') === `#${entry.target.id}`
          if (active) a.setAttribute('aria-current', 'location')
          else a.removeAttribute('aria-current')
        })
      }
    },
    { rootMargin: '-40% 0px -55% 0px' }
  )
  sections.forEach((s) => observer.observe(s))
}