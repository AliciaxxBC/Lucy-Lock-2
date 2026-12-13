// ==UserScript==
// @name         Abyssal Seal
// @namespace    https://github.com/AliciaxxBC/Abyssal-Seal
// @version      1.26.3
// @description  Self-restoring, keyholder-controlled padlock and remote appearance tools for Bondage Club.
// @author       AliciaxxBC
// @license      GPL-3.0-or-later
// @icon64       data:image/svg+xml,<svg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' fill='none' stroke='%238a5a1c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='4' y='11' width='16' height='10' rx='2' fill='%23d4a64a'/><path d='M8 11V7a4 4 0 0 1 8 0v4'/><circle cx='12' cy='16' r='1.2' fill='%238a5a1c'/></svg>
// @homepageURL  https://github.com/AliciaxxBC/Lucy-Lock-2
// @supportURL   https://github.com/AliciaxxBC/Lucy-Lock-2/issues
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js
// @match        https://bondageprojects.elementfx.com/R*
// @match        https://www.bondageprojects.elementfx.com/R*
// @match        https://bondage-europe.com/R*
// @match        https://www.bondage-europe.com/R*
// @match        https://bondageprojects.com/R*
// @match        https://www.bondageprojects.com/R*
// @match        https://bondageeurope.com/R*
// @match        https://www.bondageeurope.com/R*
// @match        https://bondage-asia.com/club/R*
// @match        https://www.bondage-asia.com/club/R*
// @run-at       document-end
// @inject-into  page
// @grant        none
// @noframes
// ==/UserScript==

(() => {
  'use strict';
  const bundleUrl = "https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js";
  const load = (attempt) => {
    const script = document.createElement('script');
    script.crossOrigin = 'anonymous';
    script.src = bundleUrl + '?' + Date.now();
    script.onerror = () => {
      script.remove();
      if (attempt < 5) setTimeout(() => load(attempt + 1), attempt * 3000);
      else console.error('[Abyssal Seal] Could not load bundle.js after 5 attempts.');
    };
    document.head.appendChild(script);
  };
  load(1);
})();
