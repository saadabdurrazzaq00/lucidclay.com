/* =========================================
   LUCID CLAY — AVATAR SYSTEM
   ========================================= */

const AVATAR_DIRECTORY = 'avatars/';

const AVATAR_POOL = Object.freeze([
  'avatar-01.webp',
  'avatar-02.webp',
  'avatar-03.webp',
  'avatar-04.webp',
  'avatar-05.webp',
  'avatar-06.webp'
]);

export function getInitials(name = '') {

  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => Array.from(word)[0])
    .join('')
    .toUpperCase() || '?';

}

/* Assign an unused portrait to a new lead */

export function allocateAvatar(leads = []) {

  const used = new Set(
    leads.map(lead => lead.avatar)
  );

  const available = AVATAR_POOL.filter(
    avatar => !used.has(avatar)
  );

  if (!available.length) {
    return null;
  }

  return available[
    Math.floor(Math.random() * available.length)
  ];

}

/* Create a portrait with an initials fallback */

export function createAvatar(
  name,
  filename,
  className = ''
) {

  const avatar = document.createElement('span');

  avatar.className = `lc-avatar ${className}`.trim();

  avatar.setAttribute('aria-hidden', 'true');

  const fallback = document.createElement('span');

  fallback.className = 'lc-avatar-fallback';

  fallback.textContent = getInitials(name);

  avatar.append(fallback);

  if (!filename) {
    return avatar;
  }

  const image = document.createElement('img');

  image.className = 'lc-avatar-image';
  image.alt = '';
  image.width = 256;
  image.height = 256;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.draggable = false;

  image.addEventListener('load', () => {

    avatar.classList.add('is-loaded');

  }, { once: true });

  image.addEventListener('error', () => {

    image.remove();

    avatar.classList.remove('is-loaded');

  }, { once: true });

  avatar.append(image);

  image.src = AVATAR_DIRECTORY + filename;

  return avatar;

}
