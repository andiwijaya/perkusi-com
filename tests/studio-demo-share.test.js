import assert from "node:assert/strict";
import test from "node:test";
import { siteOrigin } from "../src/app/routes.js";
import { messages } from "../src/i18n/messages.js";
import {
  studioDemoHref,
  studioDemos,
  studioDemoWhatsAppHref,
} from "../src/studio/demos.js";

test("WhatsApp shares a named public Studio deep link for every demo in both languages", () => {
  for (const locale of ["id", "en"]) {
    for (const id of studioDemos) {
      const share = new URL(studioDemoWhatsAppHref(id, locale));
      assert.equal(share.origin + share.pathname, "https://wa.me/");
      const [message, link] = share.searchParams.get("text").split("\n");
      const title = messages[locale][`studioDemo.${id}.title`];
      assert(title);
      assert(message.includes(title));
      assert.equal(link, siteOrigin + studioDemoHref(id, locale));
      const studio = new URL(link);
      assert.equal(
        studio.pathname,
        locale === "en" ? "/en/studio/" : "/studio/",
      );
      assert.deepEqual([...studio.searchParams], [["demo", id]]);
      assert.equal(studio.hash, "");
    }
  }
});
