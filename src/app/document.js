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
      {
        route: "studio",
        title: "home.card1.title",
        copy: "home.card1.copy",
        meta: "home.card1.meta",
        action: "common.studio",
        symbol: "drum",
        marks: 4,
      },
      {
        route: "beatbox",
        title: "home.card3.title",
        copy: "home.card3.copy",
        meta: "home.card3.meta",
        action: "home.explore",
        symbol: "playground",
        marks: 5,
      },
      {
        route: "pads",
        title: "home.pads.title",
        copy: "home.pads.copy",
        meta: "home.pads.meta",
        action: "common.pads",
        symbol: "playground",
        marks: 5,
      },
      {
        route: "instruments",
        title: "home.articles.title",
        copy: "home.articles.copy",
        meta: "home.articles.meta",
        action: "home.articles.action",
        image: "/images/instruments/gong-ageng.webp",
      },
    ];
    const toolCards = cards
      .map(
        (card) =>
          `<article class="tool-card"${card.route === "pads" ? " data-pad-station-card" : ""}${card.route === "instruments" ? " data-instrument-articles-card" : ""}><a class="tool-card-link" ${routeAttrs(card.route)} aria-labelledby="tool-${card.route}-action"><div class="card-meta">${tag("span", card.meta)}${tag("span", card.route === "instruments" ? "home.articles.badge" : "common.playable", 'class="badge"')}</div>${card.image ? `<img class="home-article-cover" src="${card.image}" alt="" width="1536" height="1024" loading="lazy">` : `<div class="tool-symbol ${card.symbol}-symbol" aria-hidden="true">${"<i></i>".repeat(card.marks)}</div>`}${tag("h3", card.title)}${tag("p", card.copy)}<div class="card-bottom"><span class="tool-card-cta" id="tool-${card.route}-action">${tag("span", card.action)}<span class="tool-card-arrow" aria-hidden="true">→</span></span></div></a></article>`,
      )
      .join("");
    const demoCards = studioDemos
      .map((id) => {
        const key = `studioDemo.${id}`;
        return `<li class="studio-demo-card"><a class="studio-demo-open" href="${studioDemoHref(id, locale)}" data-studio-demo="${id}" aria-labelledby="demo-${id}-action demo-${id}-title">${tag("h3", `${key}.title`, `id="demo-${id}-title"`)}${tag("p", `${key}.copy`)}${tag("span", "studioDemo.open", `class="studio-demo-action" id="demo-${id}-action"`)}</a><a class="demo-whatsapp" href="${escapeHtml(studioDemoWhatsAppHref(id, locale))}" data-studio-demo-whatsapp="${id}" target="_blank" rel="noopener noreferrer" aria-labelledby="demo-${id}-share demo-${id}-title">${tag("span", "studioDemo.whatsapp", `id="demo-${id}-share"`)}</a></li>`;
      })
      .join("");
    const demoSection = `<section id="demo" class="studio-demos wrap" aria-labelledby="studio-demos-title"><div class="studio-demo-heading">${tag("h2", "studioDemo.title", 'id="studio-demos-title"')}<div class="studio-demo-controls" hidden>${tag("button", "studioDemo.previous", 'type="button" aria-controls="studio-demo-list"')}${tag("button", "studioDemo.next", 'type="button" aria-controls="studio-demo-list"')}</div></div><ul id="studio-demo-list" class="studio-demo-list" role="list">${demoCards}</ul></section>`;
    content = `<main id="main" tabindex="-1"><section class="hero wrap" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span><span data-i18n="home.eyebrow">${text("home.eyebrow")}</span></p><h1 id="hero-title"><span data-i18n="home.hero1">${text("home.hero1")}</span> <span data-i18n="home.hero2">${text("home.hero2")}</span></h1><p class="hero-description"><span data-i18n="home.description">${text("home.description")}</span></p><p class="hero-note"><span aria-hidden="true">◌</span><span data-i18n="home.note">${text("home.note")}</span></p></div></section>${demoSection}<section id="tools" class="tools-section wrap" aria-labelledby="tools-title"><div class="section-heading"><div>${tag("h2", "home.toolsTitle", 'id="tools-title"')}</div></div><div class="tool-grid">${toolCards}</div></section><section id="approach" class="approach-section wrap" aria-labelledby="approach-title"><div class="approach-intro">${tag("h2", "home.guideTitle", 'id="approach-title"')}<p><a ${routeAttrs("tutorials")} data-i18n="home.learn">${text("home.learn")}</a></p></div><div class="principles">${["audio", "live"].map((key, index) => `<article><span>0${index + 1}</span><div>${tag("h3", `home.guide.${key}.title`)}${tag("p", `home.guide.${key}.copy`)}</div></article>`).join("")}</div></section></main>`;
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
  const socialImage = siteOrigin + (instrument?.image ?? "/social-card.png");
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
