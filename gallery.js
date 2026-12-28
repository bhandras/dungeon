const $ = selector => document.querySelector(selector);
const worlds = [
  ['The Hollow', 'blackout', $('#pitch').textContent],
  ['Cryofall', 'cryo', 'Slide across frozen caverns and blast through the ice. Watch for the Leviathan beneath the surface.'],
  ['Mycelium Prime', 'mycelium', 'Cut your way through the roots before they grow back. Some of those hanging pods have teeth.'],
  ['The Abyss', 'abyss', 'Cross vanishing bridges while night mantas circle overhead. Even your shots bend in the gravity here.'],
  ['Solaris', 'solaris', 'Dodge eruptions and skittering crabs on rivers of cooling lava. The Titan is waiting.']
];

function steps(parent, move) {
  for (const button of parent.querySelectorAll('[data-step]')) {
    button.onclick = () => move(Number(button.dataset.step));
  }
}

// Wait for the next painting before replacing the current one on slow links.
let world = 0;
steps($('.worlds'), async step => {
  world = (world + step + worlds.length) % worlds.length;
  const index = world;
  const [name, file, copy] = worlds[index];
  const image = new Image();
  image.alt = '';
  image.src = 'art/' + file + '.webp';
  try { await image.decode(); } catch { return; }
  if (index !== world) return;
  $('.scene').replaceChildren(image);
  $('#pitch').textContent = copy;
  $('#worldNumber').textContent = 'World 0' + (world + 1) + ' / 05';
  $('#worldName').textContent = name;
});

const viewer = $('#viewer');
const trailer = $('#trailer');
const video = trailer.querySelector('video');
$('#watch').onclick = () => {
  trailer.showModal();
  video.play().catch(() => {}); // Native controls stay available.
};
trailer.onclose = () => video.pause();
for (const modal of [viewer, trailer]) {
  modal.querySelector('.close').onclick = () => modal.close();
  modal.onclick = event => {
    if (event.target === modal) modal.close();
  };
}

const shots = [...document.querySelectorAll('.shot')];
const strip = $('.gallery');
const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
steps($('.gallery-controls'), step => {
  const end = strip.scrollWidth - strip.clientWidth;
  if (step > 0 && strip.scrollLeft >= end - 2) strip.scrollTo({left:0, behavior});
  else if (step < 0 && strip.scrollLeft < 2) strip.scrollTo({left:end, behavior});
  else strip.scrollBy({left:step * (shots[1].offsetLeft - shots[0].offsetLeft), behavior});
});

let current;
function showShot(index) {
  current = (index + shots.length) % shots.length;
  const link = shots[current];
  const image = viewer.querySelector('img');
  const thumbnail = link.querySelector('img');
  image.onerror = () => {
    image.onerror = null;
    image.src = thumbnail.src;
  };
  image.src = link.href;
  image.alt = thumbnail.alt;
  viewer.querySelector('strong').textContent =
    (current + 1) + ' / ' + shots.length + '　' + link.textContent;
}
shots.forEach((link, index) => {
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    showShot(index);
    viewer.showModal();
  };
});
steps(viewer, step => showShot(current + step));
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showShot(current - 1);
  if (event.key === 'ArrowRight') showShot(current + 1);
};
let touchStart;
viewer.ontouchstart = event => {
  touchStart = event.touches.length === 1 ? event.touches[0].clientX : null;
};
viewer.ontouchend = event => {
  if (touchStart === null || event.touches.length) return;
  const dx = event.changedTouches[0].clientX - touchStart;
  if (Math.abs(dx) > 60) showShot(current - Math.sign(dx));
};
