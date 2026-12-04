if (window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('sw.js', import.meta.url).href, { updateViaCache: 'none' })
    .catch((error) => console.warn('Не удалось подготовить офлайн-режим.', error))
}
