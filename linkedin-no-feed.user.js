// ==UserScript==
// @name         LinkedIn No Feed
// @namespace    https://github.com/laforcem/userscripts
// @version      1.0.0
// @description  Redirects the LinkedIn home feed to your profile and removes the Home nav item
// @match        https://www.linkedin.com/*
// @run-at       document-start
// @grant        none
// @license      MIT
// @downloadURL  https://raw.githubusercontent.com/laforcem/userscripts/main/linkedin-no-feed.user.js
// @updateURL    https://raw.githubusercontent.com/laforcem/userscripts/main/linkedin-no-feed.user.js
// ==/UserScript==

(() => {
  // The root, /feed and its tabs (/feed/foryou/ etc). Single posts live under
  // /feed/update/ and must stay reachable.
  const isFeed = (path) => path === '/' || (/^\/feed(\/|$)/.test(path) && !path.startsWith('/feed/update/'));

  const redirect = () => {
    if (isFeed(location.pathname)) location.replace('/in/me/');
  };

  redirect();
  // LinkedIn changes pages without reloading
  window.navigation?.addEventListener('currententrychange', redirect);

  // Home is a button on some pages and a link on others, so match its house icon too
  const style = document.createElement('style');
  style.textContent = `
    header nav li:has(svg[id^="house-"]),
    header nav li:has(a[href*="linkedin.com/feed"]) { display: none !important; }
  `;
  const addStyle = () => document.documentElement.appendChild(style);
  if (document.documentElement) addStyle();
  else new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); addStyle(); } }).observe(document, { childList: true });
})();
