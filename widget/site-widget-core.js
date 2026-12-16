/*
 * Site widget core — the reusable mechanics of a cookie-bound intake widget.
 *
 * Derived from the ProLead widget (prolead-widget.js): cookie transport,
 * resume-then-create session flow, idempotent send with one ambiguous retry,
 * transcript restore, phone layout that tracks the visual viewport (keyboard).
 * It owns MECHANICS ONLY. A site supplies a configuration object (see
 * docs/site-profile-onboarding.md): brand, route prefix, theme tokens,
 * per-locale strings, page allow-list. This file carries no brand, no site
 * copy and no site URL, and never invents assistant text.
 *
 * Contract with the gateway (the real routes, nothing else is called):
 *   GET  <prefix>/session   resume the session bound to the HttpOnly cookie
 *   POST <prefix>/session   create a session ({locale, page}) when none resumes
 *   POST <prefix>/message   one visitor turn ({message}) with Idempotency-Key
 *   POST <prefix>/voice     one spoken visitor turn (raw recording body); only
 *                           when the site turns `features.voice` on
 *
 * Closing and reopening the panel keeps the same session and the same history,
 * and the only thing in the header is the one close button. The ONE way to
 * start over is the opt-in footer text control `features.reset` (never in the
 * header): a small text button above the composer, an inline "Да / Отмена"
 * confirmation (no native dialog), then the SAME authenticated POST <prefix>/session
 * the widget already uses to create a session. The old conversation is not
 * deleted; the cookie changes only because the gateway answers that POST with a
 * new session. Cancel, a failed POST and a busy widget all leave the old
 * conversation, the draft and the cookie exactly as they were.
 *
 * Voice is the ProLead voice interaction, reused: MediaRecorder capture with a
 * manual start / stop / cancel / send, one XMLHttpRequest upload to the site's
 * voice route, the transcript and the reply rendered as ordinary turns. Input
 * only: nothing is spoken back, no browser speech-recognition API is used, nothing
 * auto-starts or auto-submits (a recording that reaches the 60 s ceiling STOPS
 * and waits for the visitor), and the audio lives in this closure for one
 * logical send and is never written to browser storage.
 *
 * Optional `officialEmail` (default null = off, nothing changes): one exact,
 * validated, lower-case address the site approves. In ASSISTANT messages only,
 * a standalone occurrence of exactly that address is rendered as a real
 * <a href="mailto:<address>"> with the original text. The href is that constant;
 * nothing from a reply (subject, body, query, other address) ever reaches it, the
 * link has no handler and sends nothing: the device opens its mail app after the
 * visitor's own tap. No other e-mail address, URL or markup is ever linked.
 *
 * Credential rule: the session cookie is HttpOnly and is the only credential.
 * This code never reads, stores or sends a token, a conversation id or a
 * tenant id, and uses no browser storage. No handoff, form or streaming.
 */
(function () {
  "use strict";

  if (window.SiteWidgetCore) {
    return;
  }

  var SVG_NS = "http://www.w3.org/2000/svg";
  var MOBILE_QUERY = "(max-width: 520px)";
  var MAX_SEND_ATTEMPTS = 2;

  // The one address a site may approve for a tappable mailto: lower-case ASCII, no
  // whitespace, no query, no scheme, no second "@". Anything else refuses the config.
  var OFFICIAL_EMAIL_PATTERN =
    /^[a-z0-9]+(?:[._-][a-z0-9]+)*@[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*\.[a-z]{2,24}$/;
  // What may NOT touch the address, so an embedded or look-alike address
  // (xhello@..., a.hello@..., ...@x.com.evil, ...@x.com/path, ...@x.com:80) stays text.
  // Letters / digits / marks / invisible format characters of ANY script count.
  var EMAIL_BLOCK_BEFORE = /[\p{L}\p{N}\p{M}\p{Cf}_.%+\-@\/\\]$/u;
  var EMAIL_BLOCK_AFTER = /^[\p{L}\p{N}\p{M}\p{Cf}_@%+\-\/\\]/u;
  var EMAIL_BLOCK_AFTER_JOINED = /^[.:?#&=;,!][\p{L}\p{N}\p{M}\p{Cf}_\-\/@%+]/u;

  // ── Voice constants (the ProLead values) ───────────────────────────────
  var VOICE_MAX_MS = 60000;
  var VOICE_MIN_MS = 700;
  var VOICE_MAX_BYTES = 8 * 1024 * 1024;
  var VOICE_REQUEST_TIMEOUT_MS = 360000;
  var VOICE_MIME_CANDIDATES = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/ogg",
    "audio/mp4",
  ];
  var VOICE_ACCEPTED_ESSENCES = [
    "audio/webm",
    "audio/ogg",
    "audio/opus",
    "audio/mp4",
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
    "audio/flac",
    "audio/x-flac",
    "audio/aac",
    "video/webm",
    "video/mp4",
  ];
  var VOICE_STRINGS = [
    "voiceStart",
    "voiceStop",
    "voiceSendReady",
    "voiceCancelRecording",
    "voiceDiscard",
    "voiceCancelUpload",
    "voicePermission",
    "voiceDenied",
    "voiceNoDevice",
    "voiceRecording",
    "voiceReady",
    "voiceMaxReached",
    "voiceTooShort",
    "voiceOversize",
    "voiceEmpty",
    "voiceCancelled",
    "voiceUploading",
    "voiceTranscribing",
    "voiceRejected",
    "voiceFormat",
    "voiceBusy",
    "voiceUnavailable",
    "voiceDisabledByServer",
    "voiceRetry",
    "voiceFailed",
  ];

  // Required only for a site that turns `features.reset` on.
  var RESET_STRINGS = ["resetLabel", "resetConfirm", "resetYes", "resetCancel", "resetFail"];

  var REQUIRED_STRINGS = [
    "launcherAria",
    "hint",
    "panelAria",
    "name",
    "status",
    "close",
    "placeholder",
    "inputAria",
    "sendAria",
    "typing",
    "serviceDown",
    "sendFail",
    "sessionRetry",
    "emptyReply",
  ];
  var TOKEN_NAMES = [
    "accent",
    "accentStrong",
    "accentRgb",
    "soft",
    "signal",
    "surface",
    "ink",
    "mute",
    "line",
    "onAccent",
  ];

  var BASE_PATH_PATTERN = /^\/(?:[A-Za-z0-9._~-]+\/)*$/;
  var ROUTE_PREFIX_PATTERN = /^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*$/;
  var COLOR_PATTERN = /^(?:#[0-9a-fA-F]{3,8}|rgba?\([0-9\s.,%]+\)|[0-9]{1,3},\s*[0-9]{1,3},\s*[0-9]{1,3})$/;
  var FONT_PATTERN = /^[A-Za-z0-9 ,'"_-]{1,200}$/;

  function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  // ── Voice capability helpers (pure; no state) ──────────────────────────
  function voiceMimeEssence(raw) {
    return String(raw || "").split(";")[0].trim().toLowerCase();
  }

  function isAcceptedVoiceType(raw) {
    var essence = voiceMimeEssence(raw);
    if (!essence) return false;
    return VOICE_ACCEPTED_ESSENCES.indexOf(essence) !== -1;
  }

  // "" means "record in the browser's default container"; null means "cannot".
  function pickVoiceMimeType() {
    var Recorder = window.MediaRecorder;
    if (typeof Recorder !== "function") return null;
    if (typeof Recorder.isTypeSupported !== "function") return "";
    for (var i = 0; i < VOICE_MIME_CANDIDATES.length; i += 1) {
      if (Recorder.isTypeSupported(VOICE_MIME_CANDIDATES[i])) return VOICE_MIME_CANDIDATES[i];
    }
    return null;
  }

  function detectVoiceSupport() {
    if (typeof window.MediaRecorder !== "function") return false;
    if (typeof window.XMLHttpRequest !== "function") return false;
    var devices = window.navigator && window.navigator.mediaDevices;
    if (!devices || typeof devices.getUserMedia !== "function") return false;
    if (window.isSecureContext === false) return false;
    return pickVoiceMimeType() !== null;
  }

  // ── Configuration ──────────────────────────────────────────────────────
  // Returns a normalized copy, or null when anything is off. A widget that
  // cannot be configured safely does not mount at all.

  function normalizeConfig(raw) {
    if (!isObject(raw)) return null;
    if (typeof raw.id !== "string" || !/^[a-z][a-z0-9-]{0,31}$/.test(raw.id)) return null;
    if (typeof raw.routePrefix !== "string" || !ROUTE_PREFIX_PATTERN.test(raw.routePrefix)) return null;
    var segments = raw.routePrefix.split("/");
    for (var s = 0; s < segments.length; s += 1) {
      if (segments[s] === "." || segments[s] === "..") return null;
    }

    var apiOrigin = null;
    if (raw.apiOrigin !== null && raw.apiOrigin !== undefined) {
      if (typeof raw.apiOrigin !== "string") return null;
      try {
        var parsed = new URL(raw.apiOrigin);
        if (parsed.protocol !== "https:" || parsed.origin !== raw.apiOrigin) return null;
        apiOrigin = parsed.origin;
      } catch (_originError) {
        return null;
      }
    }

    if (!Array.isArray(raw.locales) || raw.locales.length === 0) return null;
    var locales = [];
    for (var l = 0; l < raw.locales.length; l += 1) {
      if (typeof raw.locales[l] !== "string" || !/^[a-z]{2,3}$/.test(raw.locales[l])) return null;
      locales.push(raw.locales[l]);
    }
    if (locales.indexOf(raw.defaultLocale) === -1) return null;
    var rtl = Array.isArray(raw.rtlLocales) ? raw.rtlLocales.slice() : [];
    for (var r = 0; r < rtl.length; r += 1) {
      if (locales.indexOf(rtl[r]) === -1) return null;
    }

    if (!isObject(raw.pages) || !isObject(raw.pages.aliases)) return null;
    var aliases = {};
    var aliasNames = Object.keys(raw.pages.aliases);
    for (var a = 0; a < aliasNames.length; a += 1) {
      var target = raw.pages.aliases[aliasNames[a]];
      if (typeof target !== "string" || target === "") return null;
      aliases[aliasNames[a]] = target;
    }
    if (typeof raw.pages.defaultPage !== "string" || raw.pages.defaultPage === "") return null;

    var features = isObject(raw.features) ? raw.features : {};
    var hintMode = features.hint === "always" ? "always" : "hover";
    var voice = features.voice === true;
    var resetEnabled = features.reset === true;

    if (!isObject(raw.strings)) return null;
    var strings = {};
    for (var i = 0; i < locales.length; i += 1) {
      var table = raw.strings[locales[i]];
      if (!isObject(table)) return null;
      var needed = REQUIRED_STRINGS.slice();
      if (voice) needed = needed.concat(VOICE_STRINGS);
      if (resetEnabled) needed = needed.concat(RESET_STRINGS);
      var copy = {};
      for (var n = 0; n < needed.length; n += 1) {
        var value = table[needed[n]];
        if (typeof value !== "string" || value === "" || value.length > 400) return null;
        copy[needed[n]] = value;
      }
      if (typeof table.disclaimer === "string" && table.disclaimer !== "") {
        copy.disclaimer = table.disclaimer.slice(0, 400);
      }
      if (typeof table.privacyLabel === "string" && table.privacyLabel !== "") {
        copy.privacyLabel = table.privacyLabel.slice(0, 120);
      }
      strings[locales[i]] = copy;
    }

    var privacyUrl = null;
    if (raw.privacyUrl !== null && raw.privacyUrl !== undefined) {
      if (typeof raw.privacyUrl !== "string") return null;
      try {
        var privacy = new URL(raw.privacyUrl, window.location.href);
        if (privacy.protocol !== "https:") return null;
      } catch (_privacyError) {
        return null;
      }
      privacyUrl = raw.privacyUrl;
      for (var q = 0; q < locales.length; q += 1) {
        if (!strings[locales[q]].privacyLabel) return null;
      }
    }

    if (!isObject(raw.theme) || !isObject(raw.theme.tokens)) return null;
    var tokens = {};
    for (var t = 0; t < TOKEN_NAMES.length; t += 1) {
      var token = raw.theme.tokens[TOKEN_NAMES[t]];
      if (typeof token !== "string" || !COLOR_PATTERN.test(token)) return null;
      tokens[TOKEN_NAMES[t]] = token;
    }
    if (typeof raw.theme.font !== "string" || !FONT_PATTERN.test(raw.theme.font)) return null;

    var replacements = [];
    if (Array.isArray(raw.brandReplacements)) {
      for (var b = 0; b < raw.brandReplacements.length; b += 1) {
        var item = raw.brandReplacements[b];
        if (
          !isObject(item) ||
          typeof item.needle !== "string" ||
          item.needle === "" ||
          typeof item.replacement !== "string"
        ) {
          return null;
        }
        replacements.push({ needle: item.needle, replacement: item.replacement, word: item.word === true });
      }
    }

    // The brand mark is an image the site serves from ITS OWN origin. An image
    // on any other origin is ignored (the widget has no external asset
    // dependency); the initial is the fallback when there is no mark or it
    // fails to load.
    var markUrl = null;
    var markInitial = "";
    // Optional, launcher only: a separate same-origin image and surface for the closed
    // launcher. "light" (default) is a light disc; "accent" is the theme's strong accent,
    // for a mark drawn in light strokes. The header badge never uses these.
    var launcherMarkUrl = null;
    var launcherSurface = "light";
    var headerMarkUrl = null;
    if (raw.brand !== null && raw.brand !== undefined) {
      if (!isObject(raw.brand)) return null;
      if (raw.brand.markUrl !== null && raw.brand.markUrl !== undefined) {
        if (typeof raw.brand.markUrl !== "string") return null;
        // An image that is not on this page's own origin is IGNORED, not fetched:
        // the widget still mounts and shows the initial. It never reaches out.
        try {
          var mark = new URL(raw.brand.markUrl, window.location.href);
          if ((mark.protocol === "https:" || mark.protocol === "http:") && mark.origin === window.location.origin) {
            markUrl = mark.toString();
          }
        } catch (_markError) {
          markUrl = null;
        }
      }
      if (typeof raw.brand.initial === "string") markInitial = raw.brand.initial.trim().slice(0, 2);
      if (raw.brand.launcherMarkUrl !== null && raw.brand.launcherMarkUrl !== undefined) {
        if (typeof raw.brand.launcherMarkUrl !== "string") return null;
        try {
          var launcherMark = new URL(raw.brand.launcherMarkUrl, window.location.href);
          if ((launcherMark.protocol === "https:" || launcherMark.protocol === "http:") && launcherMark.origin === window.location.origin) {
            launcherMarkUrl = launcherMark.toString();
          }
        } catch (_launcherMarkError) {
          launcherMarkUrl = null;
        }
      }
      if (raw.brand.launcherSurface !== null && raw.brand.launcherSurface !== undefined) {
        if (raw.brand.launcherSurface !== "light" && raw.brand.launcherSurface !== "accent") return null;
        launcherSurface = raw.brand.launcherSurface;
      }
      if (raw.brand.headerMarkUrl !== null && raw.brand.headerMarkUrl !== undefined) {
        if (typeof raw.brand.headerMarkUrl !== "string") return null;
        try {
          var headerMark = new URL(raw.brand.headerMarkUrl, window.location.href);
          if ((headerMark.protocol === "https:" || headerMark.protocol === "http:") && headerMark.origin === window.location.origin) {
            headerMarkUrl = headerMark.toString();
          }
        } catch (_headerMarkError) {
          headerMarkUrl = null;
        }
      }
    }

    // Optional approved e-mail for the tappable mailto: link in assistant messages.
    // Absent / null = off (every other site is unchanged). Present but not exactly a
    // plain lower-case address = refuse the whole config (never guess around it).
    var officialEmail = null;
    if (raw.officialEmail !== null && raw.officialEmail !== undefined) {
      if (
        typeof raw.officialEmail !== "string" ||
        raw.officialEmail.length > 120 ||
        !OFFICIAL_EMAIL_PATTERN.test(raw.officialEmail)
      ) {
        return null;
      }
      officialEmail = raw.officialEmail;
    }

    var inputMax = typeof raw.inputMaxLength === "number" ? raw.inputMaxLength : 1000;
    if (!(inputMax >= 1 && inputMax <= 4000)) return null;

    return {
      id: raw.id,
      routePrefix: raw.routePrefix,
      apiOrigin: apiOrigin,
      locales: locales,
      defaultLocale: raw.defaultLocale,
      rtlLocales: rtl,
      pages: { aliases: aliases, defaultPage: raw.pages.defaultPage },
      features: {
        hint: hintMode,
        voice: voice,
        reset: resetEnabled,
        quickStarts: features.quickStarts === true,
        onlineDot: features.onlineDot === true,
      },
      brand: {
        markUrl: markUrl,
        initial: markInitial,
        launcherMarkUrl: launcherMarkUrl,
        launcherSurface: launcherSurface,
        headerMarkUrl: headerMarkUrl,
      },
      strings: strings,
      privacyUrl: privacyUrl,
      theme: { tokens: tokens, font: raw.theme.font },
      brandReplacements: replacements,
      officialEmail: officialEmail,
      inputMaxLength: inputMax,
    };
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Same-origin API base path. Only a path is ever taken from the page; the
  // origin is the page's own, so a script attribute cannot aim a credentialed
  // request at another host.
  function safeBasePath(value) {
    if (typeof value !== "string" || !BASE_PATH_PATTERN.test(value)) return null;
    var parts = value.split("/");
    for (var i = 0; i < parts.length; i += 1) {
      if (parts[i] === "." || parts[i] === "..") return null;
    }
    return value;
  }

  function resolveApiRoot(config, options) {
    if (config.apiOrigin !== null) {
      return { root: config.apiOrigin + "/", credentials: "include" };
    }
    var pageOrigin = window.location.origin;
    var basePath = safeBasePath(options.basePath);
    if (basePath === null && options.basePath !== undefined && options.basePath !== null) {
      return null; // an explicit but unsafe override: refuse rather than guess
    }
    if (basePath === null) {
      basePath = "/";
      if (typeof options.scriptUrl === "string" && options.scriptUrl !== "") {
        try {
          var script = new URL(options.scriptUrl);
          if (script.origin === pageOrigin) {
            var directory = new URL(".", script).pathname;
            if (/\/widget\/$/.test(directory)) {
              basePath = directory.replace(/widget\/$/, "");
            }
          }
        } catch (_scriptError) {
          basePath = "/";
        }
      }
    }
    return { root: pageOrigin + basePath, credentials: "same-origin" };
  }

  function mount(rawConfig, rawOptions) {
    var config = normalizeConfig(rawConfig);
    if (config === null) return null;
    var options = isObject(rawOptions) ? rawOptions : {};
    var api = resolveApiRoot(config, options);
    if (api === null) return null;

    var pagePath = config.routePrefix.slice(1);
    function apiUrl(name) {
      return new URL(pagePath + "/" + name, api.root).toString();
    }

    // ── Page context ─────────────────────────────────────────────────────
    function normalizePageKey(value) {
      if (typeof value !== "string") return config.pages.defaultPage;
      var key = value.trim().toLowerCase().replace(/_/g, "-");
      if (hasOwn(config.pages.aliases, key)) return config.pages.aliases[key];
      return config.pages.defaultPage;
    }
    var PAGE_KEY = normalizePageKey(options.page);

    function pageLocale() {
      var lang = "";
      var root = document.documentElement;
      if (root && typeof root.getAttribute === "function") {
        lang = String(root.getAttribute("lang") || "");
      }
      var primary = lang.trim().toLowerCase().split(/[-_]/)[0];
      return config.locales.indexOf(primary) !== -1 ? primary : config.defaultLocale;
    }

    var locale = pageLocale();
    function dirFor(code) {
      return config.rtlLocales.indexOf(code) !== -1 ? "rtl" : "ltr";
    }
    function S() {
      return config.strings[locale];
    }

    // ── Visitor copy ─────────────────────────────────────────────────────
    function visitorCopy(value) {
      var text = String(value === null || value === undefined ? "" : value);
      if (config.brandReplacements.length === 0) {
        return text.trim();
      }
      for (var i = 0; i < config.brandReplacements.length; i += 1) {
        var item = config.brandReplacements[i];
        var pattern = item.word
          ? new RegExp("\\b" + escapeRegExp(item.needle) + "\\b", "gi")
          : new RegExp(escapeRegExp(item.needle), "gi");
        text = text.replace(pattern, item.replacement);
      }
      return text
        .replace(/\s{2,}/g, " ")
        .replace(/\s+([,.;:!?])/g, "$1")
        .trim();
    }

    // ── State (closure only; no browser storage) ─────────────────────────
    var session = null;
    // The language the visitor READS is the site's <html lang> (`locale`, above). The
    // language the conversation was SAVED in is the server's, kept apart and never
    // allowed to drive the UI: a resume or a delayed answer must not undo a switch.
    var savedLocale = null;
    // The page's public greeting and quick starts per locale, from the session answer.
    var localeUi = null;
    var sessionPromise = null;
    var initPromise = null;
    var messages = [];
    var quickStarts = [];
    var isOpen = false;
    var isLoading = false;
    var initializing = false;
    var hasOpenedBefore = false;
    // Footer reset: "idle" -> "confirming" -> "resetting" -> "idle". resetPromise
    // is the single in-flight fresh POST; a second confirm joins nothing and starts nothing.
    var resetState = "idle";
    var resetPromise = null;
    var resetErrorKey = "";

    // ── DOM ──────────────────────────────────────────────────────────────
    var host = document.createElement("div");
    host.setAttribute("data-site-widget", config.id);
    document.documentElement.appendChild(host);
    var shadow = host.attachShadow({ mode: "open" });

    function el(tagName, className, text) {
      var node = document.createElement(tagName);
      if (className) node.className = className;
      if (typeof text === "string") node.textContent = text;
      return node;
    }

    function icon(className, segments) {
      var svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("class", className);
      segments.forEach(function (segment) {
        var path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", segment);
        svg.appendChild(path);
      });
      return svg;
    }

    var tokens = config.theme.tokens;
    var style = el("style");
    style.textContent = buildStyle(tokens, config.theme.font);
    if (config.id === "forge-meridian") {
      style.textContent += ".sw-launcher{border:2px solid #DA8000;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 6px 20px rgba(0,0,0,.24);animation-name:fm-amber-pulse}" +
        "@keyframes fm-amber-pulse{0%{box-shadow:0 0 0 0 rgba(218,128,0,.46),0 0 0 0 rgba(218,128,0,.22),0 6px 20px rgba(0,0,0,.24)}70%{box-shadow:0 0 0 12px rgba(218,128,0,0),0 0 0 22px rgba(218,128,0,0),0 6px 20px rgba(0,0,0,.24)}100%{box-shadow:0 0 0 0 rgba(218,128,0,0),0 0 0 0 rgba(218,128,0,0),0 6px 20px rgba(0,0,0,.24)}}" +
        "@media(prefers-reduced-motion:reduce){.sw-launcher{animation:none;box-shadow:0 0 0 5px rgba(218,128,0,.18),0 6px 20px rgba(0,0,0,.24)}}";
    }
    shadow.appendChild(style);

    // The official brand mark, one image used by the launcher and the header.
    // `makeMark` returns a decorative holder: the accessible name lives on the
    // control that contains it. If there is no mark, or it fails to load, the
    // configured initial is shown instead; never a generic chat glyph.
    function makeMark(className, url, accentSurface) {
      var holder = el("span", "sw-mark " + className);
      holder.setAttribute("aria-hidden", "true");
      if (accentSurface) holder.classList.add("sw-mark--accent");
      if (url === null) {
        holder.classList.add("sw-mark--failed");
      } else {
        var image = el("img", "sw-mark__img");
        image.setAttribute("src", url);
        image.setAttribute("alt", "");
        image.setAttribute("draggable", "false");
        image.setAttribute("decoding", "async");
        image.addEventListener("error", function () {
          holder.classList.add("sw-mark--failed");
        });
        holder.appendChild(image);
      }
      holder.appendChild(el("span", "sw-mark__initial", config.brand.initial));
      return holder;
    }

    var launcher = el("button", "sw-launcher");
    launcher.setAttribute("type", "button");
    // The closed launcher may carry its own mark and surface; the header badge below
    // always uses brand.markUrl on the light disc.
    var launcherUrl = config.brand.launcherMarkUrl !== null ? config.brand.launcherMarkUrl : config.brand.markUrl;
    var launcherAccent = config.brand.launcherSurface === "accent";
    if (launcherAccent) launcher.classList.add("sw-launcher--accent");
    launcher.appendChild(makeMark("sw-launcher__mark", launcherUrl, launcherAccent));

    var hint = el(config.features.hint === "always" ? "button" : "span", "sw-hint");
    if (config.features.hint === "always") {
      hint.setAttribute("type", "button");
    } else {
      hint.setAttribute("aria-hidden", "true");
      hint.hidden = true;
    }

    var panel = el("section", "sw-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.hidden = true;

    var header = el("header", "sw-header");
    var identity = el("div", "sw-id");
    var badge = makeMark("sw-id__badge", config.brand.markUrl, false);
    var identityCopy = el("div", "sw-id__copy");
    if (config.brand.headerMarkUrl !== null) {
      identity.classList.add("sw-id--wordmark");
      var headerBrand = el("span", "sw-id__header-brand");
      headerBrand.setAttribute("aria-hidden", "true");
      var headerLogo = el("img", "sw-id__header-logo");
      headerLogo.setAttribute("src", config.brand.headerMarkUrl);
      headerLogo.setAttribute("alt", "");
      headerLogo.setAttribute("draggable", "false");
      headerLogo.setAttribute("decoding", "async");
      headerLogo.addEventListener("error", function () {
        identity.classList.add("sw-id--fallback");
      });
      headerBrand.appendChild(headerLogo);
      identityCopy.appendChild(headerBrand);
    }
    var identityName = el("div", "sw-id__name");
    var identityRole = el("div", "sw-id__role");
    if (config.features.onlineDot) {
      var roleDot = el("span", "sw-id__dot");
      roleDot.setAttribute("aria-hidden", "true");
      identityRole.appendChild(roleDot);
    }
    var identityRoleText = el("span", "sw-id__roletext");
    identityRole.appendChild(identityRoleText);
    identityCopy.appendChild(identityName);
    identityCopy.appendChild(identityRole);
    identity.appendChild(badge);
    identity.appendChild(identityCopy);

    // The header carries exactly one control: close. There is no reset.
    var headerActions = el("div", "sw-header__actions");
    var closeButton = el("button", "sw-iconbtn sw-close");
    closeButton.setAttribute("type", "button");
    closeButton.appendChild(icon("sw-iconbtn__glyph", ["M6 6l12 12M18 6L6 18"]));
    headerActions.appendChild(closeButton);
    header.appendChild(identity);
    header.appendChild(headerActions);

    var messageList = el("div", "sw-messages");
    messageList.setAttribute("role", "log");
    messageList.setAttribute("aria-live", "polite");

    // Footer reset (opt-in): a quiet text control directly above the composer row,
    // OUTSIDE the scrolling message list, so it is always visible. No banner, no
    // explanation: just the label, then the inline confirmation when pressed.
    var resetRow = null;
    var resetButton = null;
    var resetConfirmGroup = null;
    var resetQuestion = null;
    var resetYes = null;
    var resetNo = null;
    var resetError = null;
    if (config.features.reset) {
      resetRow = el("div", "sw-reset");
      resetError = el("p", "sw-reset__error");
      resetError.setAttribute("role", "alert");
      resetError.hidden = true;
      resetButton = el("button", "sw-reset__btn");
      resetButton.setAttribute("type", "button");
      resetConfirmGroup = el("div", "sw-reset__confirm");
      resetConfirmGroup.setAttribute("role", "group");
      resetConfirmGroup.hidden = true;
      resetQuestion = el("span", "sw-reset__q");
      resetYes = el("button", "sw-reset__yes");
      resetYes.setAttribute("type", "button");
      resetNo = el("button", "sw-reset__no");
      resetNo.setAttribute("type", "button");
      resetConfirmGroup.appendChild(resetQuestion);
      resetConfirmGroup.appendChild(resetYes);
      resetConfirmGroup.appendChild(resetNo);
      resetRow.appendChild(resetError);
      resetRow.appendChild(resetButton);
      resetRow.appendChild(resetConfirmGroup);
      panel.classList.add("sw-panel--reset");
    }

    var form = el("form", "sw-form");

    var voiceBar = el("div", "sw-voice");
    var voiceStatus = el("p", "sw-voice__status");
    voiceStatus.setAttribute("role", "status");
    voiceStatus.setAttribute("aria-live", "polite");
    voiceStatus.setAttribute("aria-atomic", "true");
    var voiceTimer = el("span", "sw-voice__timer");
    voiceTimer.setAttribute("aria-hidden", "true");
    voiceBar.appendChild(voiceStatus);
    voiceBar.appendChild(voiceTimer);

    var input = el("textarea", "sw-input");
    input.setAttribute("rows", "1");
    input.setAttribute("maxlength", String(config.inputMaxLength));

    var actions = el("div", "sw-actions");
    var voiceButton = el("button", "sw-voice-btn");
    voiceButton.setAttribute("type", "button");
    var voiceButtonMic = el("span", "sw-voice-btn__mic");
    voiceButtonMic.setAttribute("aria-hidden", "true");
    voiceButtonMic.appendChild(
      icon("sw-voice-btn__icon", [
        "M12 4a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0v-5A2.5 2.5 0 0 1 12 4Z",
        "M6.5 11a5.5 5.5 0 0 0 11 0",
        "M12 16.5V20",
      ]),
    );
    var voiceButtonCancel = el("span", "sw-voice-btn__cancel", "\u00d7");
    voiceButtonCancel.setAttribute("aria-hidden", "true");
    voiceButtonCancel.hidden = true;
    voiceButton.appendChild(voiceButtonMic);
    voiceButton.appendChild(voiceButtonCancel);

    var sendButton = el("button", "sw-send");
    sendButton.setAttribute("type", "submit");
    sendButton.appendChild(icon("sw-send__icon", ["M5 12H18.5", "M12.5 6L19 12L12.5 18"]));

    // The voice controls exist only where the site turned voice on AND the
    // browser can record. A browser that cannot record sees the text composer
    // exactly as before.
    var voiceSupported = config.features.voice && detectVoiceSupport();
    if (voiceSupported) {
      actions.appendChild(voiceButton);
      form.appendChild(voiceBar);
    }
    actions.appendChild(sendButton);
    form.appendChild(input);
    form.appendChild(actions);

    var footer = null;
    var footerText = null;
    var footerLink = null;
    var hasDisclaimer = false;
    for (var d = 0; d < config.locales.length; d += 1) {
      if (config.strings[config.locales[d]].disclaimer) hasDisclaimer = true;
    }
    if (hasDisclaimer || config.privacyUrl !== null) {
      footer = el("div", "sw-footer");
      if (hasDisclaimer) {
        footerText = el("span", "sw-footer__text");
        footer.appendChild(footerText);
      }
      if (config.privacyUrl !== null) {
        footerLink = el("a", "sw-footer__link");
        footerLink.setAttribute("href", config.privacyUrl);
        footerLink.setAttribute("rel", "noopener");
        footer.appendChild(footerLink);
      }
    }

    panel.appendChild(header);
    panel.appendChild(messageList);
    if (resetRow) panel.appendChild(resetRow);
    panel.appendChild(form);
    if (footer) panel.appendChild(footer);

    shadow.appendChild(panel);
    shadow.appendChild(hint);
    shadow.appendChild(launcher);

    // Everything locale-dependent in the static chrome, in one place.
    function applyStrings() {
      var strings = S();
      var direction = dirFor(locale);
      panel.setAttribute("dir", direction);
      panel.setAttribute("lang", locale);
      panel.setAttribute("aria-label", strings.panelAria);
      launcher.setAttribute("aria-label", strings.launcherAria);
      if (config.features.hint === "always") {
        hint.setAttribute("aria-label", strings.launcherAria);
      }
      hint.textContent = strings.hint;
      identityName.textContent = strings.name;
      identityRoleText.textContent = strings.status;
      closeButton.setAttribute("aria-label", strings.close);
      input.setAttribute("placeholder", strings.placeholder);
      input.setAttribute("aria-label", strings.inputAria);
      if (resetRow) {
        resetButton.textContent = strings.resetLabel;
        resetQuestion.textContent = strings.resetConfirm;
        resetConfirmGroup.setAttribute("aria-label", strings.resetConfirm);
        resetYes.textContent = strings.resetYes;
        resetNo.textContent = strings.resetCancel;
        resetError.textContent = resetErrorKey ? strings[resetErrorKey] || "" : "";
      }
      if (footerText) footerText.textContent = strings.disclaimer || "";
      if (footerLink) footerLink.textContent = strings.privacyLabel || "";
      // The status line is re-worded only when its text really changes, so a switch
      // does not make a screen reader repeat an unchanged line.
      var statusText = voiceStatusKey ? strings[voiceStatusKey] || "" : "";
      if (voiceStatus.textContent !== statusText) voiceStatus.textContent = statusText;
      applyControlState();
    }

    // Follow the site language. Pure presentation: no request, no storage, and the
    // session, the saved messages, the draft, focus, the open state and any
    // recording or upload in flight are not touched.
    function setLocale(next) {
      if (config.locales.indexOf(next) === -1 || next === locale) return;
      var list = messageList;
      var stuck = !(typeof list.clientHeight === "number" && list.scrollTop + list.clientHeight < list.scrollHeight - 4);
      var top = list.scrollTop;
      locale = next;
      applyStrings();
      renderMessages();
      if (!stuck) list.scrollTop = top;
    }

    function syncPageLocale() {
      setLocale(pageLocale());
    }

    // The site changes <html lang> in place (no reload, no event). One observer on
    // that single attribute is the whole mechanism: no polling, no timers.
    function watchPageLanguage() {
      var Observer = window.MutationObserver;
      if (typeof Observer !== "function" || !document.documentElement) return;
      try {
        new Observer(syncPageLocale).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      } catch (_observeError) {
        // Without the observer the language is still re-read when the panel opens.
      }
    }

    // ── Rendering ────────────────────────────────────────────────────────
    function hasVisitorMessage() {
      for (var i = 0; i < messages.length; i += 1) {
        if (messages[i].role === "user") return true;
      }
      return false;
    }

    // What a message shows now. Saved messages are shown exactly as stored. Only text
    // the widget itself owns follows the site language: a notice (kept as a key) and
    // the unsaved first-touch greeting (taken from the session's localeUi, if sent).
    function messageText(message) {
      if (message.key && S()[message.key]) return S()[message.key];
      if (message.greeting) {
        var entry = localeUi && localeUi[locale];
        if (entry && entry.greeting) return entry.greeting;
      }
      return message.text;
    }

    function chipLabel(item) {
      var entry = localeUi && localeUi[locale];
      if (entry && typeof entry.quickStarts[item.index] === "string") return entry.quickStarts[item.index];
      return item.label;
    }

    // The approved address as a case-insensitive (ASCII only: no /u here, so no Unicode
    // case folding such as the Kelvin sign) literal. null when the site did not opt in.
    var officialEmailPattern =
      config.officialEmail === null ? null : new RegExp(escapeRegExp(config.officialEmail), "gi");

    // Standalone = not glued to a longer address, host, path or look-alike.
    function isStandaloneEmail(text, start, end) {
      if (start > 0 && EMAIL_BLOCK_BEFORE.test(text.slice(Math.max(0, start - 2), start))) return false;
      var after = text.slice(end, end + 3);
      return !EMAIL_BLOCK_AFTER.test(after) && !EMAIL_BLOCK_AFTER_JOINED.test(after);
    }

    // Fill an ASSISTANT bubble. Without a standalone approved address this is the plain
    // textContent path, exactly as before. With one, the text is split into DOM text nodes
    // and real <a> elements: no HTML string is ever parsed, the href is the constant
    // `mailto:` + the validated config address (never anything from the reply), and the
    // link has no handler, target or tracking: the visitor's own tap lets the device
    // open its mail app.
    function fillAssistantBubble(bubble, text) {
      var pattern = /https?:\/\/[^\s<>"']+|\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\?[^\s<>"']*)?/g;
      var cursor = 0;
      var match;
      while ((match = pattern.exec(text)) !== null) {
        var start = match.index;
        if (start > 0 && !/[\s(\[]/.test(text.charAt(start - 1))) continue;
        var value = match[0].replace(/[.,;:!?\)\]\}]+$/, "");
        var href;
        try {
          var url = new URL(value, "https://forge-meridian.com");
          if (!/^https?:$/.test(url.protocol) || url.username || url.password) continue;
          href = url.href;
        } catch (_invalidLink) { continue; }
        fillAssistantMailText(bubble, text.slice(cursor, start));
        var link = el("a", "sw-mail");
        link.setAttribute("href", href);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
        link.appendChild(document.createTextNode(value));
        bubble.appendChild(link);
        cursor = start + value.length;
      }
      fillAssistantMailText(bubble, text.slice(cursor));
    }

    function fillAssistantMailText(bubble, text) {
      if (officialEmailPattern === null || text === "") {
        bubble.appendChild(document.createTextNode(text));
        return;
      }
      var parts = [];
      var cursor = 0;
      var match;
      officialEmailPattern.lastIndex = 0;
      while ((match = officialEmailPattern.exec(text)) !== null) {
        var start = match.index;
        var end = start + match[0].length;
        if (!isStandaloneEmail(text, start, end)) continue;
        if (start > cursor) parts.push({ link: false, value: text.slice(cursor, start) });
        parts.push({ link: true, value: match[0] });
        cursor = end;
      }
      if (parts.length === 0) {
        bubble.appendChild(document.createTextNode(text));
        return;
      }
      if (cursor < text.length) parts.push({ link: false, value: text.slice(cursor) });
      parts.forEach(function (part) {
        if (!part.link) {
          bubble.appendChild(document.createTextNode(part.value));
          return;
        }
        var anchor = el("a", "sw-mail");
        anchor.setAttribute("href", "mailto:" + config.officialEmail);
        anchor.appendChild(document.createTextNode(part.value));
        bubble.appendChild(anchor);
      });
    }

    function renderMessages() {
      messageList.textContent = "";
      messages.forEach(function (message) {
        var row = el("div", "sw-message sw-message--" + message.role);
        var bubbleNode = el("div", "sw-bubble");
        if (message.role === "assistant") {
          fillAssistantBubble(bubbleNode, messageText(message));
        } else {
          bubbleNode.textContent = messageText(message);
        }
        row.appendChild(bubbleNode);
        messageList.appendChild(row);
      });
      if (initializing || isLoading) {
        var typing = el("div", "sw-message sw-message--assistant sw-message--typing");
        typing.setAttribute("role", "status");
        typing.setAttribute("aria-label", S().typing);
        var bubble = el("div", "sw-bubble sw-typing");
        for (var i = 0; i < 3; i += 1) {
          bubble.appendChild(el("span", "sw-typing__dot"));
        }
        typing.appendChild(bubble);
        messageList.appendChild(typing);
      }
      if (
        config.features.quickStarts &&
        session &&
        quickStarts.length > 0 &&
        !hasVisitorMessage() &&
        !isLoading &&
        !initializing
      ) {
        var chips = el("div", "sw-chips");
        quickStarts.forEach(function (item) {
          var label = chipLabel(item);
          var chip = el("button", "sw-chip", label);
          chip.setAttribute("type", "button");
          chip.addEventListener("click", function () {
            submitMessage(label);
          });
          chips.appendChild(chip);
        });
        messageList.appendChild(chips);
      }
      messageList.scrollTop = messageList.scrollHeight;
    }

    function addMessage(role, text) {
      messages.push({ role: role, text: text });
      renderMessages();
    }

    // A notice is the widget's own words, kept by key so it follows the site language.
    function noticeMessage(key) {
      return { role: "notice", key: key, text: S()[key] };
    }

    function addNotice(key) {
      messages.push(noticeMessage(key));
      renderMessages();
    }

    function dropNotices() {
      messages = messages.filter(function (message) {
        return message.role !== "notice";
      });
    }

    // ── Voice state machine (the ProLead interaction, reused) ────────────
    //
    //   idle -> requesting -> recording -> recorded -> uploading ->
    //   transcribing -> idle            (error is a sub-state of uploading)
    //
    // The mic button is also the cancel button while a voice turn is active;
    // the send button is stop-and-send while recording and send / retry once a
    // recording is held. Nothing starts or sends by itself.
    var voiceAllowed = config.features.voice; // the profile may switch it off
    var voiceServerDisabled = false; // the gateway said voice is not enabled
    var voiceState = "idle";
    var voiceStream = null;
    var voiceRecorder = null;
    var voiceChunks = [];
    var voiceBytes = 0;
    var voiceStartedAt = 0;
    var voiceMaxTimer = null;
    var voiceTickTimer = null;
    var voiceCancelled = false;
    var voiceOverLimit = false;
    var voiceMaxReached = false;
    var voiceSendOnStop = false;
    var voicePending = null;
    var voiceRequest = null;

    function voiceIsBusy() {
      return voiceState === "requesting" || voiceState === "uploading" || voiceState === "transcribing";
    }

    function voiceHasPending() {
      return voicePending !== null;
    }

    function voiceTurnIsActive() {
      if (!voiceSupported || !voiceAllowed || voiceServerDisabled) return false;
      if (voiceState === "idle") return false;
      if (voiceState === "error") return voiceHasPending();
      return true;
    }

    function voiceSlotLabel() {
      if (voiceServerDisabled) return S().voiceDisabledByServer;
      if (!voiceTurnIsActive()) return S().voiceStart;
      if (voiceState === "uploading" || voiceState === "transcribing") return S().voiceCancelUpload;
      if (voiceState === "recorded" || voiceState === "error") return S().voiceDiscard;
      return S().voiceCancelRecording;
    }

    function sendButtonLabel() {
      if (!voiceTurnIsActive()) return S().sendAria;
      if (voiceState === "recording") return S().voiceStop;
      if (voiceState === "error" && voiceHasPending()) return S().voiceRetry;
      return S().voiceSendReady;
    }

    function applyControlState() {
      var recording = voiceState === "recording";
      var busy = voiceIsBusy();
      var voiceActive = voiceTurnIsActive();

      var resetting = resetState === "resetting";
      // A busy widget cannot be reset (an answer or upload landing after the switch
      // would be a stale turn), so a pending confirmation just closes.
      if (resetState === "confirming" && resetBlocked()) resetState = "idle";
      applyResetControls();

      input.disabled = isLoading || voiceActive || resetting;
      sendButton.disabled = isLoading || resetting || (voiceActive && busy);
      sendButton.setAttribute("aria-label", sendButtonLabel());
      if (isLoading) {
        sendButton.classList.add("sw-send--loading");
      } else {
        sendButton.classList.remove("sw-send--loading");
      }

      if (!voiceSupported) return;

      // A profile that does not allow voice hides the control. A gateway that
      // reports voice as not enabled leaves the control VISIBLE but disabled,
      // with the honest message in the status line: it is never removed
      // silently, and it never invites another recording that cannot work.
      voiceBar.hidden = !voiceAllowed;
      voiceButton.hidden = !voiceAllowed;
      var slotIsCancel = voiceAllowed && voiceTurnIsActive();
      voiceButtonMic.hidden = slotIsCancel;
      voiceButtonCancel.hidden = !slotIsCancel;
      voiceButton.disabled = voiceServerDisabled || resetting || (!slotIsCancel && isLoading);
      voiceButton.setAttribute("aria-label", voiceSlotLabel());
      if (recording) {
        voiceButton.classList.add("sw-voice-btn--recording");
      } else {
        voiceButton.classList.remove("sw-voice-btn--recording");
      }
      if (slotIsCancel) {
        voiceButton.classList.add("sw-voice-btn--cancel");
      } else {
        voiceButton.classList.remove("sw-voice-btn--cancel");
      }
    }

    // Reset is refused while ANYTHING could still land in the old conversation:
    // the first session, a text request, any voice step (recording, held clip,
    // upload, transcription) or a session create already in flight.
    function resetBlocked() {
      return (
        initializing ||
        isLoading ||
        sessionPromise !== null ||
        (voiceSupported &&
          (voiceIsBusy() ||
            voiceState === "recording" ||
            voiceState === "recorded" ||
            (voiceState === "error" && voiceHasPending())))
      );
    }

    function applyResetControls() {
      if (!resetRow) return;
      var resetting = resetState === "resetting";
      var confirming = resetState === "confirming" || resetting;
      resetButton.hidden = confirming;
      resetButton.disabled = resetBlocked() || resetting;
      resetConfirmGroup.hidden = !confirming;
      resetYes.disabled = resetting;
      resetNo.disabled = resetting;
      resetError.hidden = resetErrorKey === "";
      resetError.textContent = resetErrorKey ? S()[resetErrorKey] || "" : "";
    }

    function setLoading(next) {
      isLoading = next;
      applyControlState();
      renderMessages();
    }

    function setVoiceState(next) {
      voiceState = next;
      applyControlState();
    }

    // The status line is kept by string key, so a language switch re-words it in place.
    var voiceStatusKey = "";
    function announceVoice(key) {
      voiceStatusKey = key || "";
      voiceStatus.textContent = voiceStatusKey ? S()[voiceStatusKey] || "" : "";
    }

    function nowMs() {
      return Date.now();
    }

    function formatClock(totalSeconds) {
      var seconds = totalSeconds % 60;
      return String(Math.floor(totalSeconds / 60)) + ":" + (seconds < 10 ? "0" : "") + String(seconds);
    }

    function updateVoiceTimer() {
      var elapsed = Math.floor((nowMs() - voiceStartedAt) / 1000);
      var limit = Math.floor(VOICE_MAX_MS / 1000);
      if (elapsed > limit) elapsed = limit;
      voiceTimer.textContent = formatClock(elapsed) + " / " + formatClock(limit);
    }

    function stopVoiceTimers() {
      if (voiceTickTimer !== null) {
        window.clearInterval(voiceTickTimer);
        voiceTickTimer = null;
      }
      if (voiceMaxTimer !== null) {
        window.clearTimeout(voiceMaxTimer);
        voiceMaxTimer = null;
      }
      voiceTimer.textContent = "";
    }

    function releaseVoiceStream() {
      var stream = voiceStream;
      voiceStream = null;
      if (!stream || typeof stream.getTracks !== "function") return;
      var tracks = stream.getTracks();
      for (var i = 0; i < tracks.length; i += 1) {
        try {
          tracks[i].stop();
        } catch (_trackError) {
          // A track that refuses to stop cannot be forced; nothing else to do.
        }
      }
    }

    function dropPendingVoice() {
      voicePending = null;
    }

    function voicePermissionMessage(error) {
      var name = error && error.name ? String(error.name) : "";
      if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
        return "voiceDenied";
      }
      if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") {
        return "voiceNoDevice";
      }
      return "voiceUnavailable";
    }

    function stopVoiceRecorder() {
      var recorder = voiceRecorder;
      if (!recorder) return;
      try {
        if (recorder.state !== "inactive") {
          recorder.stop();
          return;
        }
      } catch (_stopError) {
        // Fall through: `onstop` will not fire, so finish the turn by hand.
      }
      finishVoiceCapture();
    }

    async function startVoiceCapture() {
      if (!voiceSupported || !voiceAllowed || voiceServerDisabled) return;
      if (isLoading || resetState === "resetting" || voiceState === "recording" || voiceIsBusy()) return;
      if (resetState === "confirming") resetState = "idle";

      dropPendingVoice();
      setVoiceState("requesting");
      announceVoice("voicePermission");

      var stream;
      try {
        stream = await window.navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (permissionError) {
        setVoiceState("idle");
        announceVoice(voicePermissionMessage(permissionError));
        return;
      }

      // Cancelled (or the panel closed) while the permission prompt was open.
      if (voiceState !== "requesting") {
        voiceStream = stream;
        releaseVoiceStream();
        return;
      }

      var mimeType = pickVoiceMimeType();
      var recorder;
      try {
        recorder =
          mimeType === ""
            ? new window.MediaRecorder(stream)
            : new window.MediaRecorder(stream, { mimeType: mimeType });
      } catch (_recorderError) {
        voiceStream = stream;
        releaseVoiceStream();
        setVoiceState("idle");
        announceVoice("voiceUnavailable");
        return;
      }

      voiceStream = stream;
      voiceRecorder = recorder;
      voiceChunks = [];
      voiceBytes = 0;
      voiceCancelled = false;
      voiceOverLimit = false;
      voiceMaxReached = false;
      voiceSendOnStop = false;
      voiceStartedAt = nowMs();

      recorder.ondataavailable = function (event) {
        var chunk = event ? event.data : null;
        if (!chunk || !chunk.size) return;
        voiceBytes += chunk.size;
        if (voiceBytes > VOICE_MAX_BYTES) {
          voiceOverLimit = true;
          stopVoiceRecorder();
          return;
        }
        voiceChunks.push(chunk);
      };

      recorder.onerror = function () {
        voiceOverLimit = false;
        voiceCancelled = false;
        voiceChunks = [];
        stopVoiceRecorder();
      };

      recorder.onstop = function () {
        finishVoiceCapture();
      };

      try {
        recorder.start(1000);
      } catch (_startError) {
        voiceRecorder = null;
        releaseVoiceStream();
        setVoiceState("idle");
        announceVoice("voiceUnavailable");
        return;
      }

      setVoiceState("recording");
      announceVoice("voiceRecording");
      updateVoiceTimer();
      voiceTickTimer = window.setInterval(updateVoiceTimer, 1000);
      // The ceiling STOPS the recording and holds it. It never sends.
      voiceMaxTimer = window.setTimeout(function () {
        voiceMaxReached = true;
        stopVoiceRecorder();
      }, VOICE_MAX_MS);
    }

    function cancelVoice() {
      if (voiceState === "recording") {
        voiceCancelled = true;
        voiceSendOnStop = false;
        stopVoiceRecorder();
        return;
      }
      if (voiceRequest) {
        var request = voiceRequest;
        voiceRequest = null;
        try {
          request.abort();
        } catch (_abortError) {
          // Already finished; the response handler will settle the state.
        }
        dropPendingVoice();
        setVoiceState("idle");
        announceVoice("voiceCancelled");
        return;
      }
      if (voiceState === "requesting" || voiceState === "recorded" || voiceState === "error") {
        releaseVoiceStream();
        stopVoiceTimers();
        voiceSendOnStop = false;
        voiceMaxReached = false;
        dropPendingVoice();
        setVoiceState("idle");
        announceVoice("voiceCancelled");
      }
    }

    function finishVoiceCapture() {
      stopVoiceTimers();
      var recorder = voiceRecorder;
      voiceRecorder = null;
      releaseVoiceStream();

      var chunks = voiceChunks;
      voiceChunks = [];
      voiceBytes = 0;
      var elapsed = nowMs() - voiceStartedAt;

      var cancelled = voiceCancelled;
      var overLimit = voiceOverLimit;
      var sendNow = voiceSendOnStop;
      var reachedCeiling = voiceMaxReached;
      voiceCancelled = false;
      voiceOverLimit = false;
      voiceSendOnStop = false;
      voiceMaxReached = false;

      if (cancelled) {
        setVoiceState("idle");
        announceVoice("voiceCancelled");
        return;
      }
      if (overLimit) {
        setVoiceState("idle");
        announceVoice("voiceOversize");
        return;
      }
      if (chunks.length === 0) {
        setVoiceState("idle");
        announceVoice("voiceEmpty");
        return;
      }
      if (elapsed < VOICE_MIN_MS) {
        setVoiceState("idle");
        announceVoice("voiceTooShort");
        return;
      }

      var recorderType = recorder && recorder.mimeType ? String(recorder.mimeType) : "";
      var blob = recorderType ? new window.Blob(chunks, { type: recorderType }) : new window.Blob(chunks);
      var contentType = blob.type || recorderType;

      if (!isAcceptedVoiceType(contentType)) {
        setVoiceState("idle");
        announceVoice("voiceFormat");
        return;
      }
      if (!blob.size) {
        setVoiceState("idle");
        announceVoice("voiceEmpty");
        return;
      }
      if (blob.size > VOICE_MAX_BYTES) {
        setVoiceState("idle");
        announceVoice("voiceOversize");
        return;
      }

      var pending = { blob: blob, contentType: contentType, idempotencyKey: newIdempotencyKey() };

      if (sendNow) {
        uploadVoice(pending);
        return;
      }

      voicePending = pending;
      setVoiceState("recorded");
      announceVoice(reachedCeiling ? "voiceMaxReached" : "voiceReady");
    }

    // XMLHttpRequest rather than fetch for one behaviour fetch cannot give: the
    // upload's own `load` event is the exact moment the recording has finished
    // travelling, which separates "sending" from "waiting for transcription".
    function sendVoiceRequest(headers, blob) {
      return new Promise(function (resolve) {
        var request = new window.XMLHttpRequest();
        voiceRequest = request;
        request.open("POST", apiUrl("voice"), true);
        // Cookie only: no client-side token or conversation id is added.
        request.withCredentials = api.credentials === "include";
        request.timeout = VOICE_REQUEST_TIMEOUT_MS;
        for (var i = 0; i < headers.length; i += 1) {
          request.setRequestHeader(headers[i][0], headers[i][1]);
        }
        if (request.upload) {
          request.upload.onload = function () {
            if (voiceState === "uploading") {
              setVoiceState("transcribing");
              announceVoice("voiceTranscribing");
            }
          };
        }
        request.onload = function () {
          voiceRequest = null;
          resolve({ kind: "response", status: request.status, body: request.responseText });
        };
        request.onerror = function () {
          voiceRequest = null;
          resolve({ kind: "network" });
        };
        request.ontimeout = function () {
          voiceRequest = null;
          resolve({ kind: "network" });
        };
        request.onabort = function () {
          voiceRequest = null;
          resolve({ kind: "aborted" });
        };
        request.send(blob);
      });
    }

    function parseVoiceBody(raw) {
      if (typeof raw !== "string" || raw === "") return null;
      try {
        var parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : null;
      } catch (_parseError) {
        return null;
      }
    }

    function voiceIsRetryable(status, body) {
      if (body && typeof body.retryable === "boolean") return body.retryable;
      return status === 409 || status === 429 || status >= 500;
    }

    function voiceFailureMessage(status, body) {
      var code = body && typeof body.error === "string" ? body.error : "";
      if (status === 415 || code === "unsupported_media_type") return "voiceFormat";
      if (status === 413) return "voiceOversize";
      if (status === 422 || status === 400) return "voiceRejected";
      if (status === 429 || status === 409) return "voiceBusy";
      if (code === "voice_transcription_unavailable" || status >= 500) return "serviceDown";
      return "voiceFailed";
    }

    function failVoice(key, retryable) {
      if (!retryable) dropPendingVoice();
      setVoiceState("error");
      announceVoice(key);
    }

    function disableVoiceForSession() {
      voiceServerDisabled = true;
      dropPendingVoice();
      setVoiceState("idle");
      announceVoice("voiceDisabledByServer");
    }

    async function uploadVoice(pending) {
      voicePending = pending;
      setVoiceState("uploading");
      announceVoice("voiceUploading");

      try {
        await ensureSession();
      } catch (_sessionError) {
        failVoice("serviceDown", true);
        return;
      }

      // The recording IS the body; the HttpOnly cookie is the whole credential.
      var headers = [["Content-Type", pending.contentType]];
      if (pending.idempotencyKey) headers.push(["Idempotency-Key", pending.idempotencyKey]);

      var result = await sendVoiceRequest(headers, pending.blob);

      if (result.kind === "aborted") {
        dropPendingVoice();
        setVoiceState("idle");
        announceVoice("voiceCancelled");
        return;
      }
      if (result.kind === "network") {
        failVoice("serviceDown", true);
        return;
      }

      var body = parseVoiceBody(result.body);
      var status = result.status;

      if (status === 401) {
        clearSession();
        failVoice("sessionRetry", false);
        return;
      }

      if (body && body.error === "voice_intake_disabled") {
        disableVoiceForSession();
        return;
      }

      if (status >= 200 && status < 300 && body && typeof body.reply === "string") {
        dropPendingVoice();
        setVoiceState("idle");
        announceVoice("");
        dropNotices();
        if (typeof body.transcript === "string" && body.transcript.trim() !== "") {
          addMessage("user", body.transcript);
        }
        var spokenReply = visitorCopy(body.reply);
        // An empty reply is never replaced by invented assistant speech.
        if (spokenReply === "") {
          addNotice("emptyReply");
        } else {
          addMessage("assistant", spokenReply);
        }
        input.focus();
        return;
      }

      failVoice(voiceFailureMessage(status, body), voiceIsRetryable(status, body));
    }

    function pressVoiceSlot() {
      if (voiceTurnIsActive()) {
        cancelVoice();
        return;
      }
      startVoiceCapture();
    }

    function pressVoiceSend() {
      if (voiceState === "recording") {
        voiceSendOnStop = true;
        stopVoiceRecorder();
        return;
      }
      if (voicePending && !voiceIsBusy() && (voiceState === "recorded" || voiceState === "error")) {
        uploadVoice(voicePending);
      }
    }

    // ── Session (the real routes) ────────────────────────────────────────
    function newIdempotencyKey() {
      var webCrypto = window.crypto || window.msCrypto;
      if (!webCrypto) return null;
      if (typeof webCrypto.randomUUID === "function") return webCrypto.randomUUID();
      if (typeof webCrypto.getRandomValues !== "function") return null;
      var bytes = new Uint8Array(16);
      webCrypto.getRandomValues(bytes);
      var hex = "";
      for (var i = 0; i < bytes.length; i += 1) {
        hex += (bytes[i] + 0x100).toString(16).slice(1);
      }
      return hex;
    }

    function restoredMessages(raw) {
      if (!Array.isArray(raw)) return [];
      var restored = [];
      // Server order is kept verbatim: never sort on a timestamp, a fast
      // user/assistant pair can share a millisecond.
      raw.forEach(function (item) {
        if (!isObject(item)) return;
        var text = typeof item.text === "string" ? item.text : item.content;
        if (typeof text !== "string" || text.trim() === "") return;
        restored.push({ role: item.role === "user" ? "user" : "assistant", text: visitorCopy(text) });
      });
      return restored;
    }

    // Each quick start keeps its position in the answer, because `localeUi` is
    // index-aligned with it.
    function readQuickStarts(raw) {
      var items = [];
      if (!Array.isArray(raw)) return items;
      raw.slice(0, 32).forEach(function (item, index) {
        if (items.length >= 8 || !isObject(item) || typeof item.label !== "string") return;
        var label = item.label.trim();
        if (label !== "" && label.length <= 120) items.push({ index: index, label: label });
      });
      return items;
    }

    // `localeUi` is optional (an older gateway does not send it) and untrusted: only
    // well-formed entries for locales this entry knows are kept, bounded in size.
    function readLocaleUi(raw) {
      if (!isObject(raw)) return null;
      var table = {};
      config.locales.forEach(function (code) {
        var entry = hasOwn(raw, code) ? raw[code] : null;
        if (!isObject(entry) || typeof entry.greeting !== "string" || entry.greeting.trim() === "") return;
        if (entry.greeting.length > 2000) return;
        var labels = [];
        if (Array.isArray(entry.quickStarts)) {
          entry.quickStarts.slice(0, 32).forEach(function (label) {
            labels.push(typeof label === "string" && label.trim() !== "" && label.length <= 120 ? label.trim() : null);
          });
        }
        table[code] = { greeting: visitorCopy(entry.greeting), quickStarts: labels };
      });
      return Object.keys(table).length > 0 ? table : null;
    }

    // The server's locale is the language the conversation was SAVED in. It is
    // recorded, never applied to the UI: the site's language wins, always.
    function adoptServerLocale(body) {
      if (body && typeof body.locale === "string" && config.locales.indexOf(body.locale) !== -1) {
        savedLocale = body.locale;
      }
      localeUi = readLocaleUi(body && body.localeUi);
    }

    async function postSession() {
      var response = await fetch(apiUrl("session"), {
        method: "POST",
        credentials: api.credentials,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ locale: pageLocale(), page: PAGE_KEY }),
      });
      if (!response.ok) throw new Error("session_unavailable");
      return response.json();
    }

    // At most one resume/create in flight: an open and a quick send racing
    // must never mint two durable sessions.
    function ensureSession() {
      // A fresh-session POST is already in flight: never start a second one.
      if (resetPromise) {
        return resetPromise.then(function () {
          return ensureSession();
        });
      }
      if (session) return Promise.resolve(session);
      if (sessionPromise) return sessionPromise;
      sessionPromise = (async function () {
        try {
          var response = null;
          try {
            response = await fetch(apiUrl("session"), {
              method: "GET",
              credentials: api.credentials,
            });
          } catch (_resumeError) {
            response = null;
          }
          // A transport failure is ambiguous: retrying the resume later is
          // safer than minting a second durable session the visitor cannot see.
          if (response === null) throw new Error("session_unavailable");

          var body = null;
          var resumed = false;
          if (response.ok) {
            body = await response.json();
            resumed = true;
          } else if (response.status !== 401 && response.status !== 404) {
            throw new Error("session_unavailable");
          }
          if (!resumed) body = await postSession();

          adoptServerLocale(body);
          // The profile can switch voice off; it can never switch it on for a
          // site whose entry did not ask for it.
          if (body && body.voice === false) {
            voiceAllowed = false;
            applyControlState();
          }
          var greeting = visitorCopy(body && body.greeting);
          session = { greeting: greeting };
          quickStarts = readQuickStarts(body && body.quickStarts);

          if (resumed) {
            // The durable transcript is authoritative: replace, never append.
            var restored = restoredMessages(body && body.messages);
            var greetingMessage = greeting === "" ? null : { role: "assistant", text: greeting, greeting: true };
            var startsWithGreeting =
              greetingMessage !== null &&
              restored.length > 0 &&
              restored[0].role === "assistant" &&
              restored[0].text === greetingMessage.text;
            messages =
              greetingMessage === null || startsWithGreeting
                ? restored
                : [greetingMessage].concat(restored);
          } else if (messages.filter(function (m) { return m.role !== "notice"; }).length === 0) {
            dropNotices();
            if (greeting !== "") messages = [{ role: "assistant", text: greeting, greeting: true }];
          }
          return session;
        } finally {
          sessionPromise = null;
        }
      })();
      return sessionPromise;
    }

    function clearSession() {
      session = null;
    }

    async function initSession() {
      if (initPromise) return initPromise;
      if (resetPromise) return resetPromise;
      initPromise = (async function () {
        initializing = true;
        dropNotices();
        applyControlState();
        renderMessages();
        try {
          await ensureSession();
        } catch (_sessionError) {
          addNotice("serviceDown");
        } finally {
          initializing = false;
          initPromise = null;
          applyControlState();
          renderMessages();
        }
      })();
      return initPromise;
    }

    // ── Footer reset ─────────────────────────────────────────────────────
    function pressReset() {
      if (!resetRow || resetState !== "idle" || resetBlocked()) return;
      resetErrorKey = "";
      resetState = "confirming";
      applyControlState();
      resetNo.focus();
    }

    function cancelReset() {
      if (!resetRow || resetState !== "confirming") return;
      resetState = "idle";
      applyControlState();
      resetButton.focus();
    }

    // The explicit "Да". One in-flight fresh POST: a repeated click joins it.
    function confirmReset() {
      if (!resetRow) return Promise.resolve();
      if (resetPromise) return resetPromise;
      if (resetState !== "confirming" || resetBlocked()) return Promise.resolve();
      resetState = "resetting";
      resetErrorKey = "";
      applyControlState();
      resetPromise = (async function () {
        var body = null;
        var created = false;
        try {
          // Same authenticated session path as the first open. The cookie is only
          // replaced by the browser if this answer is a success.
          var response = await fetch(apiUrl("session"), {
            method: "POST",
            credentials: api.credentials,
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ locale: pageLocale(), page: PAGE_KEY }),
          });
          if (response.ok) {
            created = true;
            try {
              body = await response.json();
            } catch (_bodyError) {
              body = null;
            }
          }
        } catch (_resetError) {
          created = false;
        }
        if (created) {
          // The conversation behind the cookie is now the new one: replace the
          // whole view. Nothing of the old transcript, chips or notices is kept.
          adoptServerLocale(body);
          if (body && body.voice === false) voiceAllowed = false;
          var greeting = visitorCopy(body && body.greeting);
          session = { greeting: greeting };
          quickStarts = readQuickStarts(body && body.quickStarts);
          messages = greeting === "" ? [] : [{ role: "assistant", text: greeting, greeting: true }];
          input.value = "";
          resetErrorKey = "";
          if (voiceSupported && !voiceServerDisabled) announceVoice("");
        } else {
          // Failure: the old conversation, the draft and the cookie are untouched.
          resetErrorKey = "resetFail";
        }
        resetState = "idle";
        resetPromise = null;
        applyControlState();
        renderMessages();
        if (created) input.focus();
        else resetButton.focus();
      })();
      return resetPromise;
    }

    async function sendToGateway(text, idempotencyKey) {
      await ensureSession();
      var headers = { "content-type": "application/json" };
      if (idempotencyKey) headers["idempotency-key"] = idempotencyKey;
      // Only the visitor's text is sent; the cookie is the whole credential.
      var payload = JSON.stringify({ message: text });

      var response = null;
      for (var attempt = 1; attempt <= MAX_SEND_ATTEMPTS; attempt += 1) {
        var ambiguous = false;
        try {
          response = await fetch(apiUrl("message"), {
            method: "POST",
            credentials: api.credentials,
            headers: headers,
            body: payload,
          });
          ambiguous = response.status >= 500;
        } catch (_networkError) {
          response = null;
          ambiguous = true;
        }
        // The same idempotency key travels with both attempts, so the gateway
        // replays the first outcome instead of producing a second reply.
        if (!ambiguous || attempt === MAX_SEND_ATTEMPTS) break;
      }

      if (!response) return { kind: "notice", key: "serviceDown" };
      if (response.status === 401) {
        clearSession();
        return { kind: "notice", key: "sessionRetry" };
      }
      if (!response.ok) return { kind: "notice", key: "serviceDown" };

      var body = await response.json();
      var reply = visitorCopy(body && body.reply);
      // An empty reply is never replaced by invented assistant speech.
      if (reply === "") return { kind: "notice", key: "emptyReply" };
      return { kind: "reply", text: reply };
    }

    async function submitMessage(rawText) {
      var text = String(rawText === undefined || rawText === null ? "" : rawText).trim();
      if (!text || isLoading || voiceTurnIsActive() || resetState === "resetting") return;
      if (!isOpen) await openPanel();
      if (isLoading || voiceTurnIsActive() || resetState === "resetting") return;
      resetErrorKey = "";
      if (resetState === "confirming") resetState = "idle";

      input.value = "";
      dropNotices();
      addMessage("user", text);
      setLoading(true);
      var idempotencyKey = newIdempotencyKey();
      try {
        var result = await sendToGateway(text, idempotencyKey);
        messages.push(result.kind === "reply" ? { role: "assistant", text: result.text } : noticeMessage(result.key));
      } catch (_sendError) {
        messages.push(noticeMessage("sendFail"));
      } finally {
        setLoading(false);
        input.focus();
      }
    }

    // ── Phone layout: track the visual viewport so the composer stays above
    // the on-screen keyboard (ported from the ProLead widget).
    var mobileQuery = typeof window.matchMedia === "function" ? window.matchMedia(MOBILE_QUERY) : null;

    function mobileLayoutActive() {
      if (mobileQuery && typeof mobileQuery.matches === "boolean") return mobileQuery.matches;
      if (typeof window.innerWidth === "number" && window.innerWidth <= 520) return true;
      var viewport = window.visualViewport;
      return !!(viewport && typeof viewport.width === "number" && viewport.width <= 520);
    }

    function measure(value, fallback) {
      if (typeof value === "number" && isFinite(value) && value > 0) return value;
      return typeof fallback === "number" && fallback > 0 ? fallback : 0;
    }

    function syncPanelViewport() {
      if (panel.hidden || !mobileLayoutActive()) {
        panel.removeAttribute("data-sw-viewport");
        panel.style.removeProperty("--sw-vv-top");
        panel.style.removeProperty("--sw-vv-left");
        panel.style.removeProperty("--sw-vv-width");
        panel.style.removeProperty("--sw-vv-height");
        return;
      }
      var viewport = window.visualViewport || null;
      var width = measure(viewport && viewport.width, window.innerWidth);
      var height = measure(viewport && viewport.height, window.innerHeight);
      var top = viewport && typeof viewport.offsetTop === "number" ? viewport.offsetTop : 0;
      var left = viewport && typeof viewport.offsetLeft === "number" ? viewport.offsetLeft : 0;
      panel.style.setProperty("--sw-vv-top", Math.max(0, top) + "px");
      panel.style.setProperty("--sw-vv-left", Math.max(0, left) + "px");
      panel.style.setProperty("--sw-vv-width", width + "px");
      panel.style.setProperty("--sw-vv-height", height + "px");
      panel.setAttribute("data-sw-viewport", "mobile");
    }

    function bindPanelViewport() {
      if (typeof window.addEventListener === "function") {
        window.addEventListener("resize", syncPanelViewport);
        window.addEventListener("orientationchange", syncPanelViewport);
      }
      var viewport = window.visualViewport;
      if (viewport && typeof viewport.addEventListener === "function") {
        viewport.addEventListener("resize", syncPanelViewport);
        viewport.addEventListener("scroll", syncPanelViewport);
      }
      if (mobileQuery) {
        if (typeof mobileQuery.addEventListener === "function") {
          mobileQuery.addEventListener("change", syncPanelViewport);
        } else if (typeof mobileQuery.addListener === "function") {
          mobileQuery.addListener(syncPanelViewport);
        }
      }
      input.addEventListener("focus", function () {
        syncPanelViewport();
        if (typeof window.setTimeout === "function") window.setTimeout(syncPanelViewport, 120);
      });
    }

    // ── Open / close. The panel never opens by itself. ────────────────────
    async function openPanel() {
      syncPageLocale();
      isOpen = true;
      panel.hidden = false;
      launcher.hidden = true;
      hint.hidden = true;
      hasOpenedBefore = true;
      syncPanelViewport();
      input.focus();
      if (!session) await initSession();
      syncPanelViewport();
    }

    function closePanel() {
      // Closing the panel must not leave a microphone open or a held recording
      // behind: the same rule as the ProLead widget. An upload already in
      // flight is left to finish (its reply lands in the kept history). The
      // session and the history are never touched: reopening continues them.
      if (
        voiceSupported &&
        (voiceState === "recording" ||
          voiceState === "requesting" ||
          voiceState === "recorded" ||
          (voiceState === "error" && voicePending))
      ) {
        cancelVoice();
        if (!voiceServerDisabled) announceVoice("");
      }
      // An unanswered "Начать новый разговор?" is dropped, never carried over.
      if (resetState === "confirming") {
        resetState = "idle";
        applyControlState();
      }
      isOpen = false;
      panel.hidden = true;
      launcher.hidden = false;
      if (config.features.hint === "always") hint.hidden = false;
      if (hasOpenedBefore) launcher.classList.add("sw-launcher--calm");
      syncPanelViewport();
      skipHintOnce = true;
      launcher.focus();
      skipHintOnce = false;
    }

    // Returning focus to the launcher after a close must not pop the hint.
    var skipHintOnce = false;
    function showHint() {
      if (skipHintOnce) {
        skipHintOnce = false;
        return;
      }
      if (config.features.hint === "hover" && !isOpen) hint.hidden = false;
    }
    function hideHint() {
      if (config.features.hint === "hover") hint.hidden = true;
    }

    launcher.addEventListener("click", openPanel);
    if (config.features.hint === "always") hint.addEventListener("click", openPanel);
    launcher.addEventListener("mouseenter", showHint);
    launcher.addEventListener("mouseleave", hideHint);
    launcher.addEventListener("focus", showHint);
    launcher.addEventListener("blur", hideHint);
    closeButton.addEventListener("click", closePanel);
    if (voiceSupported) voiceButton.addEventListener("click", pressVoiceSlot);
    if (resetRow) {
      resetButton.addEventListener("click", pressReset);
      resetYes.addEventListener("click", confirmReset);
      resetNo.addEventListener("click", cancelReset);
    }
    panel.addEventListener("keydown", function (event) {
      if (event && event.key === "Escape") {
        // Esc first dismisses the inline confirmation; the next Esc closes.
        if (resetState === "confirming") {
          cancelReset();
          return;
        }
        closePanel();
      }
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (voiceTurnIsActive()) {
        pressVoiceSend();
        return;
      }
      submitMessage(input.value);
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        submitMessage(input.value);
      }
    });

    applyStrings();
    watchPageLanguage();
    bindPanelViewport();
    applyControlState();
    return Object.freeze({ id: config.id });
  }

  // ── Styles. Every colour, the font and the geometry come from tokens or
  // fixed neutral values; no brand literal lives here.
  function buildStyle(t, font) {
    return (
      ":host{all:initial;" +
      "--sw-accent:" + t.accent + ";--sw-accent-strong:" + t.accentStrong + ";" +
      "--sw-accent-rgb:" + t.accentRgb + ";--sw-soft:" + t.soft + ";--sw-signal:" + t.signal + ";" +
      "--sw-surface:" + t.surface + ";--sw-ink:" + t.ink + ";--sw-mute:" + t.mute + ";" +
      "--sw-line:" + t.line + ";--sw-on-accent:" + t.onAccent + ";" +
      "font-family:" + font + ",ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;" +
      "font-size:15px;line-height:1.5;color:var(--sw-ink)}" +
      "*{box-sizing:border-box}" +
      "[hidden]{display:none!important}" +
      // The launcher defaults to a LIGHT disc so a dark mark is readable; a mark drawn in
      // light strokes opts into the accent surface (brand.markSurface "accent", below).
      // The pulse ring keeps the accent.
      ".sw-launcher{position:fixed;right:24px;bottom:24px;z-index:2147483000;display:grid;width:60px;height:60px;" +
      "padding:3px;place-items:center;border:1px solid var(--sw-line);border-radius:50%;background:#fff;color:var(--sw-ink);" +
      "cursor:pointer;box-shadow:0 8px 24px rgba(var(--sw-accent-rgb),.28);" +
      "animation:sw-pulse 2.4s ease-out infinite;transition:background-color .15s ease,transform .1s ease}" +
      ".sw-launcher--calm{animation-duration:8s}" +
      ".sw-launcher:hover{background:var(--sw-soft)}" +
      ".sw-launcher:active{transform:scale(.97)}" +
      ".sw-mark{display:grid;place-items:center;overflow:hidden;border-radius:50%}" +
      ".sw-mark__img{display:block;width:100%;height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none}" +
      ".sw-mark__initial{display:none;color:var(--sw-accent-strong);font-weight:700;line-height:1}" +
      ".sw-mark--failed .sw-mark__img{display:none}" +
      ".sw-mark--failed .sw-mark__initial{display:block}" +
      ".sw-launcher__mark{width:100%;height:100%}" +
      ".sw-launcher__mark .sw-mark__initial{font-size:24px}" +
      ".sw-hint{position:fixed;right:96px;bottom:36px;z-index:2147483000;padding:9px 14px;border:0;border-radius:999px;" +
      "background:var(--sw-accent-strong);color:var(--sw-on-accent);font:inherit;font-size:13px;font-weight:600;" +
      "line-height:1;white-space:nowrap;pointer-events:none}" +
      "button.sw-hint{pointer-events:auto;cursor:pointer}" +
      ".sw-panel{position:fixed;right:24px;bottom:24px;z-index:2147483000;display:grid;width:min(380px,calc(100vw - 32px));" +
      "height:min(600px,calc(100vh - 48px));grid-template-rows:auto minmax(0,1fr) auto auto;overflow:hidden;" +
      "border-radius:16px;background:var(--sw-surface);color:var(--sw-ink);box-shadow:0 18px 48px rgba(15,26,42,.22);" +
      "animation:sw-open .2s ease-out}" +
      ".sw-header{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0;padding:12px 14px;" +
      "background:var(--sw-accent-strong);color:var(--sw-on-accent)}" +
      ".sw-id{display:flex;align-items:center;gap:10px;min-width:0}" +
      // Light disc on the dark header, for the same reason as the default launcher.
      ".sw-id__badge{width:38px;height:38px;flex:0 0 auto;padding:2px;background:#fff}" +
      ".sw-id__badge .sw-mark__initial{font-size:18px}" +
      // Accent launcher (brand.launcherSurface "accent"): a mark drawn in light strokes sits
      // on the strong accent. The image keeps its own aspect ratio (height:auto) at 70% of
      // the disc so a wide mark stays inside the circle with padding and is never clipped.
      // Launcher only: the header badge keeps its light disc.
      ".sw-launcher--accent{background:var(--sw-accent)}" +
      ".sw-launcher--accent:hover{background:var(--sw-accent-strong)}" +
      ".sw-launcher--accent .sw-mark__img{width:70%;height:auto;object-fit:contain}" +
      ".sw-launcher--accent .sw-mark__initial{color:var(--sw-on-accent)}" +
      ".sw-id__copy{min-width:0}" +
      ".sw-id--wordmark .sw-id__badge,.sw-id--wordmark .sw-id__name{display:none}" +
      ".sw-id--wordmark.sw-id--fallback .sw-id__badge{display:grid}" +
      ".sw-id--wordmark.sw-id--fallback .sw-id__name{display:block}" +
      ".sw-id--wordmark.sw-id--fallback .sw-id__header-brand{display:none}" +
      ".sw-id__header-brand{display:flex;align-items:center;margin-bottom:3px}" +
      ".sw-id__header-logo{display:block;height:20px;width:auto;max-width:210px;object-fit:contain;user-select:none;-webkit-user-drag:none}" +
      ".sw-id__name{font-size:15px;font-weight:600;line-height:1.25;overflow-wrap:anywhere}" +
      ".sw-id__role{display:flex;align-items:center;gap:6px;margin-top:2px;font-size:12px;line-height:1.2;color:rgba(255,255,255,.88)}" +
      ".sw-id__dot{width:8px;height:8px;border-radius:50%;background:var(--sw-signal)}" +
      ".sw-header__actions{display:flex;flex:0 0 auto;gap:4px}" +
      ".sw-iconbtn{display:grid;width:36px;height:36px;place-items:center;border:0;border-radius:10px;background:transparent;" +
      "color:var(--sw-on-accent);cursor:pointer;transition:background-color .15s ease}" +
      ".sw-iconbtn:hover{background:rgba(255,255,255,.16)}" +
      ".sw-iconbtn:disabled{cursor:not-allowed;opacity:.5}" +
      ".sw-iconbtn__glyph{width:20px;height:20px}" +
      ".sw-launcher:focus-visible,.sw-hint:focus-visible,.sw-chip:focus-visible,.sw-send:focus-visible,.sw-voice-btn:focus-visible,.sw-footer__link:focus-visible," +
      ".sw-input:focus-visible{outline:2px solid var(--sw-accent);outline-offset:2px}" +
      ".sw-iconbtn:focus-visible{outline:2px solid #fff;outline-offset:-2px}" +
      ".sw-messages{display:flex;min-height:0;flex-direction:column;gap:10px;overflow-x:hidden;overflow-y:auto;padding:16px;" +
      "background:var(--sw-surface)}" +
      ".sw-message{display:flex;width:100%}" +
      ".sw-message--user{justify-content:flex-end}" +
      ".sw-message--assistant,.sw-message--notice{justify-content:flex-start}" +
      ".sw-bubble{max-width:min(88%,300px);padding:10px 13px;border-radius:14px;font-size:15px;line-height:1.5;" +
      "white-space:pre-wrap;overflow-wrap:anywhere;text-align:start}" +
      ".sw-message--assistant .sw-bubble{background:var(--sw-soft);color:var(--sw-ink)}" +
      ".sw-message--user .sw-bubble{background:var(--sw-accent);color:var(--sw-on-accent)}" +
      ".sw-message--notice .sw-bubble{background:#fff;color:var(--sw-ink);border:1px dashed var(--sw-mute);font-size:14px}" +
      ".sw-bubble a.sw-mail{color:inherit;font-weight:inherit;text-decoration:underline;text-underline-offset:2px}" +
      ".sw-bubble a.sw-mail:focus-visible{outline:2px solid var(--sw-accent);outline-offset:2px;border-radius:2px}" +
      ".sw-typing{display:flex;gap:5px;align-items:center;min-height:38px}" +
      ".sw-typing__dot{width:7px;height:7px;border-radius:50%;background:var(--sw-signal);animation:sw-blink 1.2s ease-in-out infinite}" +
      ".sw-typing__dot:nth-child(2){animation-delay:.2s}.sw-typing__dot:nth-child(3){animation-delay:.4s}" +
      ".sw-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}" +
      ".sw-chip{padding:9px 13px;border:0;border-radius:999px;background:var(--sw-soft);color:var(--sw-accent-strong);" +
      "font:inherit;font-size:14px;font-weight:600;line-height:1.25;cursor:pointer;text-align:start;transition:background-color .15s ease}" +
      ".sw-chip:hover{background:var(--sw-accent);color:var(--sw-on-accent)}" +
      ".sw-panel--reset{grid-template-rows:auto minmax(0,1fr) auto auto auto}" +
      ".sw-reset{display:flex;min-width:0;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:0 12px;" +
      "padding:2px 14px 0;border-top:1px solid var(--sw-line);background:#fff}" +
      ".sw-panel--reset .sw-form{padding-top:4px;border-top:0}" +
      ".sw-reset__btn,.sw-reset__yes,.sw-reset__no{min-height:30px;padding:4px 2px;border:0;background:transparent;" +
      "font:inherit;font-size:12px;line-height:1.2;cursor:pointer}" +
      ".sw-reset__btn{color:var(--sw-mute);text-decoration:underline;text-underline-offset:2px}" +
      ".sw-reset__btn:hover{color:var(--sw-ink)}" +
      ".sw-reset__confirm{display:flex;min-width:0;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:0 12px}" +
      ".sw-reset__q{color:var(--sw-ink);font-size:13px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}" +
      ".sw-reset__yes{color:var(--sw-accent-strong);font-size:13px;font-weight:700}" +
      ".sw-reset__no{color:var(--sw-mute);font-size:13px}" +
      ".sw-reset__btn:disabled,.sw-reset__yes:disabled,.sw-reset__no:disabled{cursor:not-allowed;opacity:.45}" +
      ".sw-reset__btn:focus-visible,.sw-reset__yes:focus-visible,.sw-reset__no:focus-visible{outline:2px solid var(--sw-accent);outline-offset:1px;border-radius:4px}" +
      ".sw-reset__error{flex:1 1 100%;margin:0;padding:4px 0 0;color:#9b1c1c;font-size:12px;line-height:1.35;text-align:start;overflow-wrap:anywhere}" +
      ".sw-form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 8px;min-width:0;padding:12px;" +
      "border-top:1px solid var(--sw-line);background:#fff}" +
      ".sw-input{width:100%;min-width:0;min-height:44px;max-height:110px;padding:10px 12px;border:1px solid var(--sw-line);" +
      "border-radius:12px;background:var(--sw-surface);color:var(--sw-ink);font:inherit;font-size:15px;line-height:1.4;resize:none}" +
      ".sw-input::placeholder{color:var(--sw-mute);opacity:1}" +
      ".sw-voice{display:flex;min-width:0;flex-wrap:wrap;align-items:baseline;gap:4px 8px;grid-column:1 / -1}" +
      ".sw-voice__status{min-width:0;flex:1 1 auto;margin:0 0 9px;color:var(--sw-ink);font-size:13px;line-height:1.35;overflow-wrap:anywhere}" +
      ".sw-voice__status:empty,.sw-voice__timer:empty{display:none}" +
      ".sw-voice__timer{flex:0 0 auto;margin-bottom:9px;color:var(--sw-mute);font-size:12px;font-variant-numeric:tabular-nums}" +
      ".sw-actions{display:flex;align-items:stretch;gap:8px}" +
      ".sw-voice-btn{display:grid;width:44px;min-height:44px;flex:0 0 auto;place-items:center;border:1px solid var(--sw-line);" +
      "border-radius:12px;background:#fff;color:var(--sw-accent);cursor:pointer;" +
      "transition:background-color .15s ease,color .15s ease,box-shadow .15s ease}" +
      ".sw-voice-btn:hover{background:var(--sw-soft)}" +
      ".sw-voice-btn__icon{width:20px;height:20px}" +
      ".sw-voice-btn__mic,.sw-voice-btn__cancel{display:grid;place-items:center}" +
      ".sw-voice-btn__cancel{font-size:20px;line-height:1}" +
      ".sw-voice-btn--cancel{background:transparent;color:var(--sw-mute)}" +
      ".sw-voice-btn--recording{border-color:var(--sw-accent);background:var(--sw-accent);color:var(--sw-on-accent);" +
      "box-shadow:0 0 0 3px rgba(251,191,36,.55)}" +
      ".sw-voice-btn--recording:hover{background:var(--sw-accent-strong)}" +
      ".sw-voice-btn:disabled{cursor:not-allowed;opacity:.5}" +
      ".sw-send{display:grid;width:44px;min-height:44px;place-items:center;border:0;border-radius:12px;" +
      "background:var(--sw-accent);color:var(--sw-on-accent);cursor:pointer;transition:background-color .15s ease}" +
      ".sw-send:hover{background:var(--sw-accent-strong)}" +
      ".sw-send__icon{width:20px;height:20px}" +
      ".sw-send:disabled,.sw-input:disabled{cursor:wait;opacity:.6}" +
      '[dir="rtl"] .sw-send__icon{transform:scaleX(-1)}' +
      ".sw-footer{padding:8px 14px 10px;background:#fff;color:var(--sw-mute);font-size:12px;line-height:1.4;text-align:start}" +
      ".sw-footer__text:not(:empty)+.sw-footer__link{margin-inline-start:6px}" +
      ".sw-footer__link{color:var(--sw-accent);text-decoration:underline}" +
      "@keyframes sw-pulse{" +
      "0%{box-shadow:0 0 0 0 rgba(var(--sw-accent-rgb),.35),0 0 0 0 rgba(var(--sw-accent-rgb),.2),0 8px 24px rgba(var(--sw-accent-rgb),.28)}" +
      "70%{box-shadow:0 0 0 14px rgba(var(--sw-accent-rgb),0),0 0 0 26px rgba(var(--sw-accent-rgb),0),0 8px 24px rgba(var(--sw-accent-rgb),.28)}" +
      "100%{box-shadow:0 0 0 0 rgba(var(--sw-accent-rgb),0),0 0 0 0 rgba(var(--sw-accent-rgb),0),0 8px 24px rgba(var(--sw-accent-rgb),.28)}}" +
      "@keyframes sw-open{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}" +
      "@keyframes sw-blink{0%,80%,100%{opacity:.3}40%{opacity:1}}" +
      "@media (max-width:520px){" +
      ".sw-launcher{right:16px;bottom:16px;width:56px;height:56px}" +
      ".sw-hint{right:84px;bottom:28px}" +
      ".sw-panel{top:var(--sw-vv-top,0px);left:var(--sw-vv-left,0px);right:auto;bottom:auto;width:var(--sw-vv-width,100vw);" +
      "height:var(--sw-vv-height,100vh);max-width:none;max-height:none;border-radius:0;box-shadow:none}" +
      ".sw-form{padding-bottom:12px}" +
      ".sw-reset__btn,.sw-reset__yes,.sw-reset__no{min-height:36px}" +
      ".sw-footer{padding-bottom:max(10px,env(safe-area-inset-bottom))}" +
      ".sw-input{font-size:16px}}" +
      "@media (prefers-reduced-motion:reduce){" +
      ".sw-launcher{animation:none;box-shadow:0 0 0 6px rgba(var(--sw-accent-rgb),.15),0 8px 24px rgba(var(--sw-accent-rgb),.28);transition:none}" +
      ".sw-panel{animation:none}.sw-typing__dot{animation:none;opacity:.7}" +
      ".sw-iconbtn,.sw-chip,.sw-send,.sw-voice-btn{transition:none}}"
    );
  }

  window.SiteWidgetCore = Object.freeze({
    version: "1",
    mount: mount,
    // Exposed for the offline test harness only; pure functions, no DOM.
    normalizeConfig: normalizeConfig,
  });
})();
