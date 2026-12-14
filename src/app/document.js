import { renderSiteShell } from "./site-shell.js";
import { messages } from "../i18n/messages.js";
import { createTranslator } from "../i18n/locale.js";
import {
  navigationHref,
  pageAlternates,
  pagePath,
  siteOrigin,
  tutorialGuidePage,
  tutorialToolByPage,
} from "./routes.js";
import { renderBeatbox } from "../beatbox/page.js";
import { renderStudio } from "../studio/page.js";
import {
  studioDemos,
  studioDemoHref,
  studioDemoWhatsAppHref,
} from "../studio/demos.js";
import { renderPadStation } from "../pads/page.js";
import {
  renderTutorialGuide,
  renderTutorialSearch,
} from "../tutorials/page.js";
import { tutorialGuides } from "../tutorials/topics.js";
import { instrumentByPage, isInstrumentPage } from "../instruments/catalog.js";
import { articleContent } from "../instruments/content.js";
import {
  articleBreadcrumb,
  renderInstrumentIndex,
  renderInstrumentArticle,
} from "../instruments/render.js";

export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}
function jsonLd(data, marker = "") {
  return `<script type="application/ld+json"${marker ? ` ${marker}` : ""}>${JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c")}</script>`;
}
// A static four-beat waveform keeps the homepage independent of audio.
function rhythmMark() {
  const hits = [84, 30, 48, 16, 75, 26, 43, 22, 95, 26, 64, 34, 72, 23, 46, 18];
  const bars = hits
    .map((peak, i) =>
      [0.5, 1, 0.74, 0.4, 0.29, 0.14]
        .map((ratio, j) => {
          const x = (i * 6 + j) * 6 + 3;
          const height = Math.round(peak * ratio);
          return `M${x} ${100 - height}v${height * 2}`;
        })
        .join(""),
    )
    .join("");
  return `<svg class="rhythm-mark" aria-hidden="true" viewBox="0 0 576 200" fill="none">
    <defs><linearGradient id="beat-ink"><stop stop-color="#c3f36b"/><stop offset=".52" stop-color="#d6ff91"/><stop offset="1" stop-color="#77dec1"/></linearGradient></defs>
    <path stroke="currentColor" stroke-dasharray="2 5" d="M0 32H576M0 66H576M0 134H576M0 168H576"/>
    <path stroke="url(#beat-ink)" stroke-linecap="round" stroke-width="3.5" d="${bars}"/>
  </svg>`;
}

export function renderDocument(page, locale) {
  const t = createTranslator(messages, locale);
  const text = (key) => escapeHtml(t(key));
  const tag = (name, key, attrs = "") =>
    `<${name} data-i18n="${key}" ${attrs}>${text(key)}</${name}>`;
  const path = (target) => navigationHref(target, locale);
  const routeAttrs = (target, anchor) =>
    `data-route="${target}"${anchor ? ` data-route-anchor="${anchor}"` : ""} href="${navigationHref(target, locale, anchor)}"`;
  const { brand, header } = renderSiteShell(page, locale);
  const tutorialTool = tutorialToolByPage[page];
  const footer = `<footer class="site-footer wrap">${brand}<p>© <span id="year">2026</span> <span data-i18n="common.footer">${text("common.footer")}</span></p><nav data-i18n-aria-label="common.footerLabel" aria-label="${text("common.footerLabel")}"><a data-home-anchor="tools" href="${path("home")}#tools" data-i18n="common.tools">${text("common.tools")}</a><a data-home-anchor="approach" href="${path("home")}#approach" data-i18n="common.approach">${text("common.approach")}</a><a ${routeAttrs("tutorials")} data-i18n="common.tutorials">${text("common.tutorials")}</a><a ${routeAttrs("privacy")} data-i18n="common.privacy">${text("common.privacy")}</a></nav></footer>`;
  let content;
  if (page === "home") {
    const cards = [
      ["studio", "home.card1", "common.studio"],
      ["beatbox", "home.card3", "home.explore"],
      ["pads", "home.pads", "common.pads"],
    ];
    const toolCards = cards
      .map(
        ([route, key, action]) =>
          `<article class="tool-card"${route === "pads" ? " data-pad-station-card" : ""}>
        <a class="tool-card-link" ${routeAttrs(route)} aria-labelledby="tool-${route}-action" aria-describedby="tool-${route}-copy">
          <div class="tool-preview" aria-hidden="true"></div>
          ${tag("h3", key + ".title")}
          ${tag("p", key + ".copy", `id="tool-${route}-copy"`)}
          <span class="tool-card-cta" id="tool-${route}-action">${tag("span", action)}<span class="tool-card-arrow" aria-hidden="true">→</span></span>
        </a>
      </article>`,
      )
      .join("");
    const articleCard = `<article class="tool-card" data-instrument-articles-card><a ${routeAttrs("instruments")}>
      <img src="/images/instruments/gong-ageng.webp" alt="" width="1536" height="1024" loading="lazy">
      <div>${tag("h3", "home.articles.title")}${tag("p", "home.articles.copy")}${tag("span", "home.articles.action")}</div>
    </a></article>`;
    const demoCards = studioDemos
      .map((id) => {
        const key = `studioDemo.${id}`;
        return `<li class="studio-demo-card"><a class="studio-demo-open" href="${studioDemoHref(id, locale)}" data-studio-demo="${id}" aria-labelledby="demo-${id}-action demo-${id}-title">${tag("h3", `${key}.title`, `id="demo-${id}-title"`)}${tag("p", `${key}.copy`)}${tag("span", "studioDemo.open", `class="studio-demo-action" id="demo-${id}-action"`)}</a><a class="demo-whatsapp" href="${escapeHtml(studioDemoWhatsAppHref(id, locale))}" data-studio-demo-whatsapp="${id}" target="_blank" rel="noopener noreferrer" aria-labelledby="demo-${id}-share demo-${id}-title">${tag("span", "studioDemo.whatsapp", `id="demo-${id}-share"`)}</a></li>`;
      })
      .join("");
    const demoSection = `<section id="demo" class="studio-demos wrap" aria-labelledby="studio-demos-title"><div class="studio-demo-heading">${tag("h2", "studioDemo.title", 'id="studio-demos-title"')}<div class="studio-demo-controls" hidden>${tag("button", "studioDemo.previous", 'type="button" aria-controls="studio-demo-list"')}${tag("button", "studioDemo.next", 'type="button" aria-controls="studio-demo-list"')}</div></div><ul id="studio-demo-list" class="studio-demo-list" role="list">${demoCards}</ul></section>`;
    content = `<main id="main" tabindex="-1">
      <section class="hero wrap" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow"><span class="status-dot"></span>${tag("span", "home.note")}</p>
          <h1 id="hero-title">${tag("span", "home.hero1")} ${tag("span", "home.hero2")}</h1>
          ${tag("p", "home.description", 'class="hero-description"')}
        </div>${rhythmMark()}
      </section>
      <section id="tools" class="tools-section wrap" aria-labelledby="tools-title">
        ${tag("h2", "home.toolsTitle", 'id="tools-title" class="visually-hidden"')}
        <div class="tool-grid">${toolCards}</div>
      </section>
      ${demoSection}
      <section id="approach" class="approach-section wrap" aria-labelledby="approach-title">
        <div class="approach-intro">${tag("h2", "home.guideTitle", 'id="approach-title"')}
        <a ${routeAttrs("tutorials")}>${tag("span", "home.learn")} →</a></div>
        ${articleCard}
        <div class="principles">${["audio", "live"].map((key, index) => `<article><span>0${index + 1}</span><div>${tag("h3", `home.guide.${key}.title`)}${tag("p", `home.guide.${key}.copy`)}</div></article>`).join("")}</div>
      </section></main>`;
  } else if (page === "tutorials") {
    const cards = Object.entries(tutorialGuides)
      .map(
        ([tool, { nameKey }]) =>
          `<article class="tool-card tutorial-hub-card"><a ${routeAttrs(tutorialGuidePage(tool))} aria-labelledby="guide-${tool}" class="tutorial-hub-link"><div class="tutorial-hub-preview tutorial-hub-preview--${tool}" aria-hidden="true"></div><div class="tutorial-hub-card-body">${tag("h2", nameKey, `id="guide-${tool}"`)}${tag("p", `tutorialHub.${tool}`)}${tag("span", "tutorialHub.open", 'class="tutorial-hub-action"')}</div></a></article>`,
      )
      .join("");
    content = `<main id="main" class="tutorial-hub wrap" tabindex="-1"><header class="tutorial-hub-intro">${tag("h1", "tutorialHub.title")}${tag("p", "tutorialHub.intro")}</header>${renderTutorialSearch(locale, true)}<div class="tutorial-hub-grid">${cards}</div></main>`;
  } else if (tutorialTool) {
    content = renderTutorialGuide(tutorialTool, locale);
  } else if (page === "beatbox") {
    content = renderBeatbox(locale);
  } else if (page === "studio") {
    content = renderStudio(locale);
  } else if (page === "pads") {
    content = renderPadStation(locale);
  } else if (page === "instruments") {
    content = renderInstrumentIndex(locale);
  } else if (instrumentByPage(page)) {
    const instrument = instrumentByPage(page);
    content = renderInstrumentArticle(
      instrument.slug,
      locale,
      articleContent[instrument.slug],
    );
  } else if (page === "privacy") {
    content = `<main id="main" class="document-page wrap" tabindex="-1">${tag("h1", "privacy.heading")}${tag("p", "privacy.updated", 'class="muted"')}${["analytics", "signals", "locale", "projects", "block"].map((key) => tag("p", "privacy." + key)).join("")}<p><a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer" data-i18n="privacy.optout">${text("privacy.optout")}</a> · <a href="https://policies.google.com/privacy" rel="noopener noreferrer" data-i18n="privacy.policy">${text("privacy.policy")}</a></p>${tag("p", "privacy.unavailable")}</main>`;
  } else if (page === "notFound") {
    content = `<main id="main" class="document-page wrap" tabindex="-1">${tag("h1", "notFound.heading")}${tag("p", "notFound.copy")}<a class="button" ${routeAttrs("home")} data-i18n="common.back">${text("common.back")}</a></main>`;
  } else {
    content = `<main id="main" class="document-page wrap" tabindex="-1">${tag("p", "common.comingSoon", 'class="eyebrow"')}${tag("h1", "soon." + page + ".heading")}${tag("p", "soon." + page + ".copy")}${tag("p", "soon.note")}<a class="button" data-home-anchor="tools" href="${path("home")}#tools" data-i18n="common.tools">${text("common.tools")}</a></main>`;
  }
  const descriptionKey = "meta." + page + ".description";
  const socialKey = page === "home" ? "meta.home.social" : descriptionKey;
  const canonical = siteOrigin + pagePath(page, locale);
  const instrument = instrumentByPage(page);
  const article = instrument && articleContent[instrument.slug][locale];
  const socialImage =
    siteOrigin +
    (instrument?.image ??
      (page === "home" ? `/social-home-${locale}.png` : "/social-card.png"));
  let schema = "";
  if (page === "home") {
    schema = jsonLd({
      "@type": "WebSite",
      name: "Perkusi.com",
      url: siteOrigin + "/",
    });
  } else if (article) {
    schema =
      jsonLd(
        {
          "@type": "Article",
          headline: article.title,
          description: article.dek,
          image: [socialImage],
          inLanguage: locale,
          datePublished: "2026-11-15T00:00:00+07:00",
          dateModified: "2026-11-15T00:00:00+07:00",
          author: {
            "@type": "Organization",
            name: "Perkusi.com",
            url: siteOrigin,
          },
          publisher: {
            "@type": "Organization",
            name: "Perkusi.com",
            url: siteOrigin,
          },
          mainEntityOfPage: canonical,
        },
        "data-article-schema",
      ) +
      jsonLd(articleBreadcrumb(instrument, locale), "data-breadcrumb-schema");
  }
  const verification =
    page === "home" && locale === "id"
      ? '<meta name="google-site-verification" content="wY6uR6JfTINeoqcoI__5FTi8TptZKxd4r7R3NZs1RyI">'
      : "";
  const discovery =
    page === "notFound"
      ? '<meta name="robots" content="noindex">'
      : `<link rel="canonical" href="${canonical}">${pageAlternates(page)
          .map(
            ([lang, url]) =>
              `<link rel="alternate" hreflang="${lang}" href="${url}">`,
          )
          .join("")}<meta name="robots" content="max-image-preview:large">`;
  return `<!doctype html><html lang="${locale}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#121513"><title>${text("meta." + page + ".title")}</title><meta name="description" content="${text(descriptionKey)}">${verification}${discovery}<meta property="og:type" content="${article ? "article" : "website"}"><meta property="og:site_name" content="Perkusi.com"><meta property="og:title" content="${text("meta." + page + ".title")}"><meta property="og:description" content="${text(socialKey)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${socialImage}"><meta property="og:image:width" content="${instrument ? 1536 : 1200}"><meta property="og:image:height" content="${instrument ? 1024 : 630}"><meta property="og:locale" content="${locale === "id" ? "id_ID" : "en_US"}"><meta property="og:locale:alternate" content="${locale === "id" ? "en_US" : "id_ID"}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="stylesheet" href="/src/style.css">${page === "beatbox" ? '<link rel="stylesheet" href="/src/beatbox/style.css"><link rel="stylesheet" href="/src/project/style.css">' : ""}${page === "studio" ? '<link rel="stylesheet" href="/src/studio/style.css">' : ""}${page === "pads" ? '<link rel="stylesheet" href="/src/pads/style.css">' : ""}${isInstrumentPage(page) ? '<link rel="stylesheet" href="/src/instruments/style.css">' : ""}${schema}<script type="module" src="/src/main.js"></script>${page === "studio" ? '<script type="module" src="/src/studio/entry.js"></script>' : ""}</head><body data-page="${page}">${header}${content}${footer}</body></html>`;
}
