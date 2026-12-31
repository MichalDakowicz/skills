// Runs before the first paint so a chosen look does not flash.
try { const l = localStorage.getItem('stoppress:look'); if (l === 'light' || l === 'dark') document.documentElement.dataset.look = l; } catch {}
