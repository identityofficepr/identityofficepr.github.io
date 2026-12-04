const greeting = document.querySelector('.festive-greeting');
const key = 'afteriimage-festive-2026-v2-seen';
const now = Date.now();
if (greeting && now >= Date.parse('2026-12-01T00:00:00+02:00') &&
    now < Date.parse('2027-01-07T00:00:00+02:00')) {
  let seen = false;
  try { seen = localStorage.getItem(key) === 'yes'; } catch {}
  if (!seen) {
    greeting.showModal();
    try { localStorage.setItem(key, 'yes'); } catch {}
  }
  greeting.querySelector('a').addEventListener('click', () => greeting.close());
}
