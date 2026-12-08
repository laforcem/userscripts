// ==UserScript==
// @name         Twitter/X to TwitterViewer Redirect
// @version      2.0
// @description  Redirect twitter.com/x.com profile and tweet links to a healthy Nitter instance, picked from status.d420.de.
// @match        *://twitter.com/*
// @match        *://www.twitter.com/*
// @match        *://x.com/*
// @match        *://www.x.com/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      status.d420.de
// @namespace    https://github.com/laforcem/userscripts
// @downloadURL  https://raw.githubusercontent.com/laforcem/userscripts/main/twitter-viewer-redirect.user.js
// @updateURL    https://raw.githubusercontent.com/laforcem/userscripts/main/twitter-viewer-redirect.user.js
// ==/UserScript==

// @name is kept from the twitterviewer.net era on purpose: script managers
// match updates by name + namespace, so renaming would orphan installed copies.

(function() {
    'use strict';

    const STATUS_URL = 'https://status.d420.de/api/v1/instances';
    const CACHE_KEY = 'nitterInstances';
    // Instances die without warning, so never trust a list older than one
    // status-page refresh (~15 min). Caching at all is needed because the
    // status page rate-limits (429) repeat visitors.
    const CACHE_TTL_MS = 15 * 60 * 1000;
    // Pick randomly among the best few so we don't all pile onto one instance.
    const TOP_N = 3;

    const pathPattern = /^https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)(\/[A-Za-z0-9_]+(?:\/.*)?)$/;
    const match = window.location.href.match(pathPattern);
    if (!match) return;
    const path = match[1];

    const go = (hosts) => {
        const pool = hosts.slice(0, TOP_N);
        const host = pool[Math.floor(Math.random() * pool.length)];
        window.location.replace(`https://${host}${path}`);
    };

    // Feed shape: { hosts: [{ domain, healthy, is_bad_host, points, ... }], last_update, ... }
    const parseHealthy = (text) => {
        let data;
        try { data = JSON.parse(text); } catch (e) { return []; }
        if (!data || !Array.isArray(data.hosts)) return [];
        return data.hosts
            .filter((h) => h.healthy === true && !h.is_bad_host && typeof h.domain === 'string')
            .sort((a, b) => (b.points || 0) - (a.points || 0))
            .map((h) => h.domain);
    };

    const cached = GM_getValue(CACHE_KEY, null);
    if (cached && cached.hosts.length && Date.now() - cached.time < CACHE_TTL_MS) {
        go(cached.hosts);
        return;
    }

    // No fresh list means no known-good instance: stay on X rather than
    // guess at one that may be dead.
    const fallback = () => console.warn('[nitter-redirect] status page unavailable, not redirecting');

    GM_xmlhttpRequest({
        method: 'GET',
        url: STATUS_URL,
        timeout: 8000,
        onload: (res) => {
            const hosts = res.status === 200 ? parseHealthy(res.responseText) : [];
            if (!hosts.length) return fallback();
            GM_setValue(CACHE_KEY, { time: Date.now(), hosts });
            go(hosts);
        },
        onerror: fallback,
        ontimeout: fallback,
    });
})();
