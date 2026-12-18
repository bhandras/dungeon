// Invitations live only in the fragment. Never post player names or codes.
function parseInvite(value) {
  // The iPhone app and previously shared cards still use the Pages URL.
  const text = value.trim();
  const base = [
    'https://dungeonblackout.com/beat/#',
    'https://www.dungeonblackout.com/beat/#',
    'https://bhandras.github.io/dungeon/beat/#',
    'dungeonblackout://beat/#'
  ].find(prefix => text.startsWith(prefix));
  const parts = (base ? text.slice(base.length) : text).split('&');
  if (parts.length > 2 || (parts.length === 2 && !parts[1].startsWith('by='))) return;
  const code = parts[0].toUpperCase();
  const match = /^D1-([A-Z0-9]{7})(?:-(\d{1,9}))?$/.exec(code);
  if (!match || parseInt(match[1], 36) > 0xffffffff) return;
  let name = '';
  if (parts[1]) {
    try {
      const decoded = decodeURIComponent(parts[1].slice(3)).normalize('NFC');
      name = Array.from(decoded.replace(/[\p{C}]/gu,'').trim()).slice(0,12).join('');
    } catch { return; }
  }
  return {code, name, score:match[2], fragment:code + (name ? '&by=' + encodeURIComponent(name) : '')};
}

const form = document.querySelector('#enter');
const input = document.querySelector('#code');
const error = document.querySelector('#error');
const hint = 'Check the code or paste the complete link your friend sent you.';
form.onsubmit = event => {
  event.preventDefault();
  const invite = parseInvite(input.value);
  if (!invite) {
    error.textContent = hint;
    input.focus();
    return;
  }
  location.hash = invite.fragment;
};

const ready = document.querySelector('#ready');
const heading = document.querySelector('#heading');
const originalHeading = heading.cloneNode(true);
const target = document.querySelector('#target');
const originalTarget = target.textContent;

function showInvite() {
  const fragment = location.hash.slice(1);
  const invite = fragment.length <= 320 && parseInvite(fragment);
  form.hidden = Boolean(invite);
  ready.hidden = !invite;
  error.textContent = fragment && !invite ? hint : '';
  if (invite && invite.name) heading.textContent = invite.name + ' challenges you';
  else heading.replaceChildren(...originalHeading.cloneNode(true).childNodes);
  if (!invite) {
    target.textContent = originalTarget;
    return;
  }
  const {code, score} = invite;
  target.textContent =
    (score ? 'Beat ' + Number(score).toLocaleString() + ' points.' : 'Set the first score.') +
    ' Same cave. Four base weapons. Free to play.';
  document.querySelector('#play').href = 'dungeonblackout://beat/#' + invite.fragment;
  const copy = document.querySelector('#copy');
  copy.textContent = 'Copy ' + code;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      copy.textContent = 'Copied ' + code;
    } catch { prompt('Copy your challenge code', code); }
  };
}
window.addEventListener('hashchange', showInvite);
showInvite();
