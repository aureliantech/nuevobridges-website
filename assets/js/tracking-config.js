/* ============================================================================
   AURELIAN TRACKING — PER-SITE CONFIG
   ----------------------------------------------------------------------------
   THIS FILE IS UNIQUE TO THIS SITE. Never copy it between clients.
   tracking.js is shared and can be overwritten freely; this one cannot.

   Loads before tracking.js. Both live in /js/.
   ========================================================================== */

var AURELIAN_CONFIG = {

  // For the console banner and sanity-checking you're in the right repo.
  client_name: 'Nuevo Bridges Law',

  // GA4 → Admin → Data Streams → your web stream
  ga4_id: 'G-9D2JCHL0HP',

  // CallRail → Settings → Integrations → JavaScript Snippet
  // Snippet looks like: //cdn.callrail.com/companies/COMPANY/SWAP/12/swap.js
  callrail_company: '560038759',
  //
  // NUMBER SWAPPING IS OFF. callrail_swap is blank on purpose so CallRail's
  // swap.js never loads and every visitor sees the one main number,
  // 575-237-6575, everywhere on the site. tracking.js will log
  // "config missing required keys: callrail_swap" in the console; that is
  // expected. To turn swapping back on, restore: '6f844cb78379c6dccaf6'
  callrail_swap: '',

  // The firm's REAL number(s). Any format — comparison is digits-only.
  // A string, or an array of strings for multi-line firms.
  house_number: '+15752376575',

  // GDPR. true → EEA/UK visitors are gated until they consent.
  // US visitors are unaffected either way.
  consent_mode: true,

  // Consent banner library. Downloaded ONLY for EEA/UK visitors — a US visitor
  // never requests either file. Leave both '' to skip the banner entirely.
  cmp_src: '/assets/js/cookieconsent.umd.js',
  cmp_css: '/assets/css/cookieconsent.css',

  // Leave false. Debug turns itself on automatically for localhost and Vercel
  // preview deploys, and can be switched on for any live page with
  // ?aurelian_debug=1. Only set true here to force it on in production.
  debug: false

};
