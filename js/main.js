(function () {
  const GM = window.GM || { lang: "en", page: "home", tokens: {} };
  const SETTINGS = window.FORGE_SETTINGS || { toastMs: 2600, printDelayMs: 500 };
  let locale = { toasts: GM.toasts || {} };
  let current = GM.lang || "en";

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function interpolate(value) {
    return String(value).replace(/\{(\w+)\}/g, function (_, key) {
      return GM.tokens && GM.tokens[key] != null ? GM.tokens[key] : "{" + key + "}";
    });
  }

  function path(obj, key) {
    return String(key).split(".").reduce(function (acc, part) {
      return acc && acc[part] != null ? acc[part] : undefined;
    }, obj);
  }

  function text(key) {
    if (!locale) return "";
    const value = path(locale, key);
    return typeof value === "string" ? interpolate(value) : "";
  }

  function showToast(message) {
    const toast = document.querySelector(".toast");
    if (!toast || !message) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () {
      toast.classList.remove("show");
    }, SETTINGS.toastMs);
  }

  function applyPerson() {
    const node = document.getElementById("person-data");
    if (!node) return;
    const person = JSON.parse(node.textContent);
    if (person.name) GM.tokens.name = person.name;
    const copy = (person.i18n && (person.i18n[current] || person.i18n.en)) || {};
    if (copy.name) GM.tokens.name = copy.name;
    document.querySelectorAll("[data-person]").forEach(function (el) {
      const value = copy[el.dataset.person];
      if (typeof value === "string") el.textContent = value;
    });
    document.querySelectorAll("[data-person-br]").forEach(function (el) {
      const value = copy[el.dataset.personBr];
      if (typeof value === "string") el.innerHTML = esc(value).replace(/\n/g, "<br>");
    });
    const tags = document.getElementById("person-tags");
    if (tags && Array.isArray(copy.tags)) {
      tags.innerHTML = copy.tags.map(function (tag) {
        const icon = esc(tag.icon || "chart");
        return '<span class="tag' + (tag.accent ? " accent" : "") + '"><svg viewBox="0 0 24 24"><use href="#' + icon + '"/></svg><span>' + esc(tag.label || "") + "</span></span>";
      }).join("");
    }
    const about = document.getElementById("person-about");
    if (about) about.hidden = typeof copy.bio !== "string" || copy.bio.trim() === "";
    const highlights = document.getElementById("person-highlights");
    const highlightsWrap = document.getElementById("person-highlights-wrap");
    if (highlights) {
      const list = Array.isArray(copy.highlights) ? copy.highlights : [];
      highlights.innerHTML = list.map(function (item) {
        const meta = item.meta ? "<small>" + esc(item.meta) + "</small>" : "";
        return "<article><h3>" + esc(item.title || "") + "</h3>" + meta + "<p>" + esc(item.text || "") + "</p></article>";
      }).join("");
      if (highlightsWrap) highlightsWrap.hidden = list.length === 0;
    }
  }

  function applyTeam() {
    const node = document.getElementById("team-data");
    if (!node) return;
    let team = [];
    try { team = JSON.parse(node.textContent); } catch (error) { return; }
    team.forEach(function (person) {
      const copy = (person.i18n && (person.i18n[current] || person.i18n.en)) || {};
      document.querySelectorAll('[data-member="' + person.id + '"]').forEach(function (el) {
        const key = el.dataset.card;
        if (key && typeof copy[key] === "string") el.textContent = copy[key];
      });
    });
  }

  function renderLegal() {
    if (document.body.dataset.page !== "legal" || !locale || !locale.legal) return;
    const type = document.body.dataset.doc || "privacy";
    const doc = locale.legal.docs[type] || locale.legal.docs.privacy;
    if (!doc) return;
    const title = document.getElementById("legal-title");
    const intro = document.getElementById("legal-intro");
    const sections = document.getElementById("legal-sections");
    if (title) title.textContent = doc.title || "";
    if (intro) intro.textContent = interpolate(doc.intro || "");
    if (sections) {
      sections.innerHTML = (doc.sections || []).map(function (section, index) {
        return "<article><span>" + (index + 1) + "</span><div><h2>" + esc(section.title || "") + "</h2><p>" + esc(interpolate(section.body || "")) + "</p></div></article>";
      }).join("");
    }
    const site = GM.tokens.site || "";
    document.title = (doc.title || "") + (site ? " — " + site : "");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", interpolate(doc.intro || ""));
  }

  function primeTokens() {
    const node = document.getElementById("person-data");
    if (!node) return;
    try {
      const person = JSON.parse(node.textContent);
      if (person.name) GM.tokens.name = person.name;
    } catch (error) {}
  }

  function caseRows(item, key) {
    const list = item && item[key];
    return Array.isArray(list) ? list : [];
  }

  function caseNum(index) {
    return String(index).padStart(2, "0");
  }

  function applyCase() {
    const id = document.body.dataset.case;
    if (!id || !locale || !locale.cases || !locale.cases.items) return;
    const item = locale.cases.items[id];
    if (!item) return;
    const render = function (nodeId, html) {
      const el = document.getElementById(nodeId);
      if (el) el.innerHTML = html;
    };
    render("case-facts", caseRows(item, "facts").map(function (row) {
      return "<article><small>" + esc(row[0]) + "</small><strong>" + esc(row[1]) + "</strong></article>";
    }).join(""));
    render("case-challenges", caseRows(item, "challenges").map(function (row, index) {
      return "<article><span>" + caseNum(index + 1) + "</span><div><h3>" + esc(row[0]) + "</h3><p>" + esc(row[1]) + "</p></div></article>";
    }).join(""));
    render("case-modules", caseRows(item, "modules").map(function (row, index) {
      return "<article class=\"case-module\"><b>" + caseNum(index + 1) + "</b><h3>" + esc(row[0]) + "</h3><p>" + esc(row[1]) + "</p></article>";
    }).join(""));
    render("case-flow", caseRows(item, "flow").map(function (row, index) {
      return "<li><span>" + caseNum(index + 1) + "</span><div><b>" + esc(row[0]) + "</b><p>" + esc(row[1]) + "</p></div></li>";
    }).join(""));
    render("case-architecture", caseRows(item, "architecture").map(function (row, index) {
      return "<article><small>" + caseNum(index + 1) + "</small><h3>" + esc(row[0]) + "</h3><p>" + esc(row[1]) + "</p></article>";
    }).join(""));
    render("case-roles", caseRows(item, "roles").map(function (row) {
      return "<article class=\"case-role-row\"><h3>" + esc(row[0]) + "</h3><p>" + esc(row[1]) + "</p></article>";
    }).join(""));
    render("case-results", caseRows(item, "results").map(function (row) {
      return "<article class=\"case-result\"><h3>" + esc(row[0]) + "</h3><p>" + esc(row[1]) + "</p></article>";
    }).join(""));
    render("case-stages", caseRows(item, "stages").map(function (row, index) {
      return "<article><span>" + caseNum(index + 1) + "</span><h3>" + esc(row[0]) + "</h3><p>" + esc(row[1]) + "</p></article>";
    }).join(""));
  }

  function applyLocale() {
    primeTokens();
    const localizedAddress = path(locale, "ui.legalAddress");
    if (typeof localizedAddress === "string" && localizedAddress) {
      GM.tokens.address = localizedAddress;
    }
    document.documentElement.lang = current;
    document.documentElement.dir = locale.dir === "rtl" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const value = text(el.dataset.i18n);
      if (value) el.textContent = value;
    });
    document.querySelectorAll(".map-mosaic[aria-label]").forEach(function (el) {
      if (typeof localizedAddress === "string" && localizedAddress) {
        el.setAttribute("aria-label", localizedAddress);
      }
    });
    document.querySelectorAll("[data-i18n-br]").forEach(function (el) {
      const value = text(el.dataset.i18nBr);
      if (value) el.innerHTML = esc(value).replace(/\n/g, "<br>");
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const value = text(el.dataset.i18nAria);
      if (value) el.setAttribute("aria-label", value);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      const value = text(el.dataset.i18nAlt);
      if (value) el.setAttribute("alt", value);
    });
    document.querySelectorAll("[data-i18n-img]").forEach(function (el) {
      const image = path(locale, el.dataset.i18nImg);
      if (!image || typeof image !== "object") return;
      if (image.alt) el.alt = interpolate(image.alt);
      if (image.src) {
        const next = image.src.charAt(0) === "/" ? image.src : "/" + image.src;
        const url = new URL(el.getAttribute("src") || next, location.origin);
        if (url.pathname !== next) el.src = next + url.search;
      }
    });
    if (locale.images && locale.images.profile && locale.images.profile.src) {
      const src = locale.images.profile.src.charAt(0) === "/" ? locale.images.profile.src : "/" + locale.images.profile.src;
      document.documentElement.style.setProperty("--profile-image", "url('" + src + "')");
    }
    const short = document.querySelector('.language-menu [data-lang="' + current + '"] span');
    document.querySelectorAll(".current-lang").forEach(function (el) {
      el.textContent = short ? short.textContent : current.toUpperCase();
    });
    document.querySelectorAll("[data-lang]").forEach(function (el) {
      el.classList.toggle("active", el.dataset.lang === current);
    });
    document.querySelectorAll(".language-picker").forEach(function (el) {
      el.classList.remove("open");
    });
    applyPerson();
    applyTeam();
    const site = GM.tokens.site || "";
    const meta = document.querySelector('meta[name="description"]');
    if (document.body.dataset.page === "home" && locale.meta) {
      if (locale.meta.homeTitle) document.title = locale.meta.homeTitle;
      if (meta && locale.meta.homeDescription) meta.setAttribute("content", locale.meta.homeDescription);
    } else if (document.body.dataset.page === "platform" && locale.meta) {
      if (locale.meta.platformTitle) document.title = locale.meta.platformTitle;
      if (meta && locale.meta.platformDescription) meta.setAttribute("content", locale.meta.platformDescription);
    } else if (document.body.dataset.page === "error" && locale.error) {
      document.title = locale.error.title + (site ? " — " + site : "");
      if (meta) meta.setAttribute("content", locale.error.text || "");
    } else if (document.body.dataset.page === "person") {
      if (GM.tokens.name) document.title = GM.tokens.name + (site ? " — " + site : "");
      const intro = document.querySelector('[data-person="contactIntro"]');
      if (meta && intro) meta.setAttribute("content", intro.textContent);
    } else if (document.body.dataset.page === "industry") {
      const title = text("industry." + (document.body.dataset.industry || "") + ".title");
      const lead = text("industry." + (document.body.dataset.industry || "") + ".lead");
      if (title) document.title = title + (site ? " — " + site : "");
      if (meta && lead) meta.setAttribute("content", lead);
    } else if (document.body.dataset.page === "case") {
      const title = text("cases.items." + (document.body.dataset.case || "") + ".title");
      const lead = text("cases.items." + (document.body.dataset.case || "") + ".lead");
      if (title) document.title = title + (site ? " — " + site : "");
      if (meta && lead) meta.setAttribute("content", lead);
      applyCase();
    }
    renderLegal();
    const pathName = location.pathname === "/" ? "/" : location.pathname.replace(/\/$/, "");
    const homeSlug = pathName.replace(/^\//, "");
    const homeSections = ["industries", "contacts", "how-we-work", "plant-rules", "cases"];
    const canonicalPath = document.body.dataset.page === "home" && homeSections.indexOf(homeSlug) !== -1 ? "/" : pathName;
    const canonicalHref = location.origin + canonicalPath;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.href = canonicalHref;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", canonicalHref);
    const ogLocales = { en: "en_US", ru: "ru_RU", uz: "uz_UZ", ar: "ar_AR", zh: "zh_CN" };
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale && ogLocales[current]) ogLocale.setAttribute("content", ogLocales[current]);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    if (twTitle) twTitle.setAttribute("content", document.title);
    const desc = document.querySelector('meta[name="description"]');
    const descText = desc ? desc.getAttribute("content") || "" : "";
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (ogDesc) ogDesc.setAttribute("content", descText);
    if (twDesc) twDesc.setAttribute("content", descText);
  }

  // Страницы рендерятся на сервере. Язык пишется в cookie и страница открывается заново без ?lang=.
  function setLanguage(lang) {
    if (!lang || lang === GM.lang) return;
    const cookieName = GM.langCookie || "forge-lang";
    const maxAge = (Number(GM.langCookieDays) || 365) * 24 * 3600;
    document.cookie = cookieName + "=2." + lang + ";path=/;max-age=" + maxAge + ";samesite=lax";
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    window.location.href = url.toString();
  }

  document.querySelectorAll(".language-button").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      const picker = button.closest(".language-picker");
      const open = picker.classList.toggle("open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.querySelectorAll("[data-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      setLanguage(button.dataset.lang);
    });
  });
  document.addEventListener("click", function () {
    document.querySelectorAll(".language-picker").forEach(function (el) {
      el.classList.remove("open");
      const button = el.querySelector(".language-button");
      if (button) button.setAttribute("aria-expanded", "false");
    });
  });

  const menu = document.querySelector(".mobile-menu");
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    document.querySelectorAll(".menu-button").forEach(function (button) {
      button.setAttribute("aria-expanded", "false");
    });
  }
  document.querySelectorAll(".menu-button").forEach(function (button) {
    button.addEventListener("click", function () {
      const open = menu && !menu.classList.contains("open");
      if (!menu) return;
      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.querySelectorAll(".mobile-menu-close, .mobile-menu a").forEach(function (el) {
    el.addEventListener("click", closeMenu);
  });

  document.querySelectorAll("[data-i18n-toast]").forEach(function (el) {
    el.addEventListener("click", function () {
      showToast(text(el.dataset.i18nToast));
    });
  });
  document.querySelectorAll("[data-scroll]").forEach(function (el) {
    el.addEventListener("click", function () {
      const target = document.querySelector(el.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  const homeSections = ["industries", "contacts", "how-we-work", "plant-rules", "cases"];
  const legacyHomeSections = { approach: "how-we-work", security: "plant-rules" };
  function homeSectionSlug(pathname) {
    const slug = String(pathname || "/").replace(/\/$/, "").replace(/^\//, "");
    return homeSections.indexOf(slug) === -1 ? "" : slug;
  }
  function scrollHomeSection(slug, smooth) {
    const target = document.getElementById(slug);
    if (!target) return;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }
  function placeHomeSection(smooth) {
    if (document.body.dataset.page !== "home") return "";
    let slug = homeSectionSlug(location.pathname);
    if (!slug && location.hash) {
      const hash = location.hash.replace(/^#/, "");
      slug = legacyHomeSections[hash] || (homeSections.indexOf(hash) === -1 ? "" : hash);
      if (slug) history.replaceState({ homeSection: slug }, "", "/" + slug + location.search);
    }
    if (!slug) return "";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollHomeSection(slug, smooth);
    return slug;
  }
  if (document.body.dataset.page === "home") {
    placeHomeSection(false);
    requestAnimationFrame(function () { placeHomeSection(false); });
    window.addEventListener("load", function () { placeHomeSection(false); });
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link || link.target === "_blank" || link.origin !== location.origin) return;
      const slug = homeSectionSlug(link.pathname);
      if (!slug) return;
      event.preventDefault();
      closeMenu();
      if (homeSectionSlug(location.pathname) !== slug) {
        history.pushState({ homeSection: slug }, "", link.pathname + link.search);
      }
      scrollHomeSection(slug, true);
    });
    window.addEventListener("popstate", function () {
      const slug = homeSectionSlug(location.pathname);
      if (slug) scrollHomeSection(slug, true);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const dialog = document.querySelector(".contact-dialog");
  document.querySelectorAll("[data-open-contact]").forEach(function (button) {
    button.addEventListener("click", function () {
      closeMenu();
      if (dialog) dialog.showModal();
    });
  });
  const dialogClose = document.querySelector(".dialog-close");
  if (dialogClose && dialog) dialogClose.addEventListener("click", function () { dialog.close(); });
  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }
  const form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const data = new FormData(form);
      const submitBtn = form.querySelector('[type="submit"]');
      const status = form.querySelector("[data-form-status]");
      const tokenInput = form.querySelector('[name="form_token"]');
      const areaInput = form.querySelector('[name="area"]');
      const tokenValue = tokenInput ? tokenInput.value : "";
      const areaValue = areaInput ? areaInput.value : "";
      if (status) {
        status.hidden = true;
        status.textContent = "";
      }
      const payload = {
        name: String(data.get("name") || "").trim(),
        email: String(data.get("email") || "").trim(),
        company: String(data.get("company") || "").trim(),
        area: String(data.get("area") || "").trim(),
        message: String(data.get("message") || "").trim(),
        website: String(data.get("website") || "").trim(),
        form_token: tokenValue,
        consent: data.get("consent") ? true : form.querySelector('[type="checkbox"]')?.checked === true,
        lang: current,
        page: location.pathname || "/"
      };
      if (submitBtn) submitBtn.disabled = true;
      fetch(form.getAttribute("action") || "/api/lead.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return null; }).then(function (body) {
          if (!res.ok || !body || !body.ok) {
            throw new Error((body && body.error) || text("toasts.formErrorSend"));
          }
          form.reset();
          if (tokenInput) tokenInput.value = tokenValue;
          if (areaInput) areaInput.value = areaValue;
          if (dialog) dialog.close();
          showToast(text("toasts.formSent"));
        });
      }).catch(function (error) {
        const message = (error && error.message) || text("toasts.formErrorSend");
        if (status) {
          status.hidden = false;
          status.textContent = message;
        } else {
          showToast(message);
        }
      }).finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
    });
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });

  const legalSelect = document.querySelector(".legal-mobile-select");
  if (legalSelect) {
    legalSelect.addEventListener("change", function () {
      location.href = "/" + legalSelect.value;
    });
  }
  document.querySelector("[data-print]")?.addEventListener("click", function () { window.print(); });
  document.querySelector("[data-pdf]")?.addEventListener("click", function () {
    showToast(text("toasts.pdf"));
    setTimeout(function () { window.print(); }, SETTINGS.printDelayMs);
  });

  document.querySelector("[data-vcard]")?.addEventListener("click", function () {
    const node = document.getElementById("person-data");
    if (!node) return;
    const person = JSON.parse(node.textContent);
    const copy = (person.i18n && (person.i18n[current] || person.i18n.en)) || {};
    const card = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:" + (person.familyName || "") + ";" + (person.givenName || "") + ";;;",
      "FN:" + (person.name || ""),
      "ORG:" + (person.org || ""),
      "TITLE:" + (copy.role || ""),
      "TEL;TYPE=WORK,VOICE:" + (person.phone || ""),
      "EMAIL;TYPE=WORK:" + (person.email || ""),
      "URL:" + (person.website || ""),
      "ADR;TYPE=WORK:;;" + (person.addressLocality || "") + ";;;" + (person.addressCountry || ""),
      "END:VCARD"
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
    link.download = String(person.name || "contact").replace(/\s+/g, "-") + ".vcf";
    link.click();
    URL.revokeObjectURL(link.href);
    showToast(text("toasts.contactSaved"));
  });

  const balloon = document.getElementById("map-balloon");
  const balloonClose = document.getElementById("map-balloon-close");
  const balloonShow = document.getElementById("map-balloon-show");
  if (balloon && balloonClose && balloonShow) {
    balloonClose.addEventListener("click", function () {
      balloon.hidden = true;
      balloonShow.hidden = false;
    });
    balloonShow.addEventListener("click", function () {
      balloon.hidden = false;
      balloonShow.hidden = true;
    });
  }

  setLanguage(current);
})();
