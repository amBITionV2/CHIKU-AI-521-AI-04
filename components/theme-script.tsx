export function ThemeScript() {
  const code = `
    try {
      const t = localStorage.getItem('theme');
      if (t === 'dark') document.documentElement.classList.add('dark');
    } catch {}
  `
  return <script dangerouslySetInnerHTML={{ __html: code }} />
}
