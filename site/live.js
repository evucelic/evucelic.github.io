// Today's words and a year of reviews, from my Anki bot. The block stays hidden if the bot does not answer.
const WIDGET = 'https://anki.eugen-vucelic.from.hr/widget';
const anki = fetch(WIDGET, { signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));

const element = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};
// A dictionary entry's first few senses: "1. close (e.g. friend); familiar; friendly" as "close (e.g. friend); familiar".
const gloss = (meaning) => meaning.replace(/^1\. /, '').split(/ 2\. |; /).slice(0, 2).join('; ');
const plural = (n, noun) => `${n.toLocaleString('en-GB')} ${noun}${n === 1 ? '' : 's'}`;

function word(w) {
  const card = element('div', {},
    element('div', { className: 'word', lang: 'ja', textContent: w.word }),
    element('p', {}, element('span', { className: 'reading', lang: 'ja', textContent: w.reading }), gloss(w.meaning)));
  if (w.passage && /^https?:\/\//.test(w.url)) {
    card.append(
      element('blockquote', { lang: 'ja', textContent: w.passage }),
      element('p', { className: 'source' }, element('a', { href: w.url, lang: 'ja', textContent: w.source || new URL(w.url).hostname })));
  }
  return card;
}

const LEVELS = [1, 40, 100, 180];

function reviews(board) {
  const counts = board.year ? board.year.reviews : board.days;
  // Anki's day ends at 4 in the morning.
  const today = new Date(Date.now() - 4 * 3600e3);
  const dayAt = (i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - (counts.length - 1 - i));
  const grid = document.getElementById('reviews');
  counts.forEach((n, i) => {
    const day = dayAt(i);
    const cell = element('i', { title: `${plural(n, 'review')}, ${day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` });
    cell.dataset.level = LEVELS.filter((least) => n >= least).length;
    if (i === 0) cell.style.gridRowStart = ((day.getDay() + 6) % 7) + 1;
    grid.append(cell);
  });
  const total = counts.reduce((a, b) => a + b, 0);
  const span = board.year ? 'in the past year' : 'in the past five weeks';
  const added = board.year ? `, ${plural(board.year.added, 'card')} added` : '';
  document.getElementById('reviews-total').textContent = `${plural(total, 'review')} ${span}${added}`;
}

anki.then((board) => {
  document.getElementById('words').append(...board.words.map(word));
  reviews(board);
  document.getElementById('anki').hidden = false;
}).catch(() => {});
