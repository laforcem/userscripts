// ==UserScript==
// @name         YT no sidebar gap
// @namespace    https://github.com/laforcem/userscripts
// @version      1.0.0
// @description  Removes the empty sidebar column on YouTube watch pages when Unhook hides suggestions.
// @match        https://www.youtube.com/*
// @run-at       document-end
// @grant        none
// @license      MIT
// @downloadURL  https://raw.githubusercontent.com/laforcem/userscripts/main/yt-no-sidebar-gap.user.js
// @updateURL    https://raw.githubusercontent.com/laforcem/userscripts/main/yt-no-sidebar-gap.user.js
// ==/UserScript==

(() => {
  // Unhook marks <html> with its settings. The sidebar also holds playlists,
  // chat and transcript/chapter panels, so keep it while any of those is open.
  const inUse = [
    '#playlist:not([hidden])',
    'ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]',
  ].join(',');
  const page = 'ytd-watch-flexy[is-two-columns_]';
  const empty = [
    `html[hide_sidebar="true"] ${page}`,
    `html[hide_recommended="true"][hide_chat="true"] ${page}:not(:has(#secondary :is(${inUse})))`,
    `html[hide_recommended="true"]:not([hide_chat="true"]) ${page}:not(:has(#secondary :is(${inUse}, ytd-live-chat-frame)))`,
  ];
  const rule = (suffix, body) => `${empty.map((s) => s + suffix).join(',\n')} { ${body} }`;

  const style = document.createElement('style');
  style.textContent = [
    rule(' #secondary', 'display: none !important;'),
    rule(' #columns', 'justify-content: center !important;'),
    // Theater player spans the window, so the text below should too.
    rule('[theater] #primary', 'max-width: none !important;'),
  ].join('\n');
  document.documentElement.append(style);

  // The player only re-measures itself on resize.
  let was = false;
  setInterval(() => {
    const s = document.querySelector('ytd-watch-flexy #secondary');
    const gone = !!s && getComputedStyle(s).display === 'none';
    if (gone !== was) { was = gone; window.dispatchEvent(new Event('resize')); }
  }, 500);
})();
