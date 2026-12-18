// R1 links show a result here. Only the separate D1 challenge goes to the game.
const modes = {survivors:'Survivors',classic:'Classic',dailycave:'Daily Cave',coop:'Co-op',practice:'Practice'};
const worlds = {hollow:'The Hollow',cryo:'Cryofall',mycelium:'Mycelium Prime',abyss:'The Abyss',solaris:'Solaris'};
const guns = {
  carbine:['Impactor','Thunderstorm'], flamethrower:['Magma Drill','Volcano'],
  nova:['Gravity Well','Singularity'], lightning:['Storm Lash','Ball Lightning'],
  rockets:['Skyhook','Armageddon'], inferno:['Inferno','Supernova'],
  megazap:['MegaZap','Riftstorm'], cyclone:['Cyclone','Railstorm']
};
function parseResult(text) {
  const match = /^R1-([a-z]+)-([a-z]+)-(\d{1,10})-(\d{1,8})-(\d{1,8})-(\d{1,6})-([A-Z0-9]{7})-([a-z1.]+)$/.exec(text);
  if (!match) return;
  const [,mode,world,score,kills,seconds,level,seed,gear] = match;
  if (!Object.hasOwn(modes,mode) || !Object.hasOwn(worlds,world) || parseInt(seed,36)>0xffffffff) return;
  const weapons = gear==='none' ? [] : gear.split('.');
  if (weapons.length>4 || weapons.some(w=>!Object.hasOwn(guns,w.replace(/1$/, '')))) return;
  return {mode,world,score,kills,seconds:Number(seconds),level,weapons,seed};
}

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
  const result = parseResult(parts[0]);
  const code = result ? 'D1-'+result.seed : parts[0].toUpperCase();
  const match = /^D1-([A-Z0-9]{7})(?:-(\d{1,9}))?$/.exec(code);
  if (!match || parseInt(match[1], 36) > 0xffffffff) return;
  let name = '';
  if (parts[1]) {
    try {
      const decoded = decodeURIComponent(parts[1].slice(3)).normalize('NFC');
      name = Array.from(decoded.replace(/[\p{C}]/gu,'').trim()).slice(0,12).join('');
    } catch { return; }
  }
  const suffix = name ? '&by=' + encodeURIComponent(name) : '';
  return {code, name, score:match[2], result, fragment:(result ? parts[0] : code)+suffix, challenge:code+suffix};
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
const category = document.querySelector('#category');
const originalCategory = category.textContent;
const summary = document.querySelector('#result');
function showResult(run, name) {
  category.textContent = modes[run.mode]+' / '+worlds[run.world];
  heading.textContent = Number(run.score).toLocaleString()+' pts';
  target.textContent = (name || 'Explorer')+' played '+modes[run.mode]+' in '+worlds[run.world]+'.';
  document.querySelector('#duration').textContent = Math.floor(run.seconds/60)+':'+String(run.seconds%60).padStart(2,'0');
  document.querySelector('#kills').textContent = Number(run.kills).toLocaleString();
  document.querySelector('#level').textContent = run.level;
  const list = document.querySelector('#loadout');
  list.replaceChildren();
  for (const weapon of run.weapons) {
    const [base,evolution] = guns[weapon.replace(/1$/, '')];
    const item = document.createElement('li');
    item.textContent = base;
    if (weapon.endsWith('1')) {
      item.className = 'evolved';
      item.textContent += ' → '+evolution;
    }
    list.append(item);
  }
}

function showInvite() {
  const fragment = location.hash.slice(1);
  const invite = fragment.length <= 320 && parseInvite(fragment);
  summary.hidden = !invite?.result;
  category.textContent = originalCategory;
  const race = document.querySelector('.race');
  race.classList.toggle('has-result',!!invite?.result);
  if (invite?.result) {
    const art = invite.result.world==='hollow' ? 'blackout' : invite.result.world;
    race.style.setProperty('--scene','url("'+new URL('../art/'+art+'.webp',document.baseURI).href+'")');
  }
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
  if (invite.result) showResult(invite.result,invite.name);
  document.querySelector('#play').href = 'dungeonblackout://beat/#' + invite.challenge;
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
