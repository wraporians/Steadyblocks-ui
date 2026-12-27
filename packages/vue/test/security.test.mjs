import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Attachment, Avatar, BreadcrumbLink, Empty, HoverCard, HoverCardTrigger,
  Item, NavigationMenuLink, PaginationLink, Sidebar,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));
const EVIL = "javascript:alert(1)";

test("anchors drop javascript: hrefs (safeHref) but keep safe ones", async () => {
  const cases = [
    h(Attachment, { name: "report.pdf", href: EVIL }),
    h(BreadcrumbLink, { href: EVIL }, () => "Home"),
    h(Empty, { title: "Nothing here", actionLabel: "Retry", href: EVIL }),
    h(HoverCard, null, () => h(HoverCardTrigger, { href: EVIL }, () => "@suraj")),
    h(Item, { title: "Project", href: EVIL }),
    h(NavigationMenuLink, { href: EVIL }, () => "Docs"),
    h(PaginationLink, { page: 2, href: EVIL }),
    h(Sidebar, {
      label: "Main",
      groups: [{ id: "g", items: [{ id: "home", label: "Home", href: EVIL }] }],
    }),
  ];
  for (const node of cases) {
    const out = await render(node);
    assert.doesNotMatch(out, /javascript:/i, out);
    assert.doesNotMatch(out, /href=/, out);
  }
  assert.match(
    await render(h(BreadcrumbLink, { href: "https://example.com" }, () => "Home")),
    /href="https:\/\/example\.com"/,
  );
  assert.match(
    await render(h(Item, { title: "Project", href: "/projects" })),
    /href="\/projects"/,
  );
});

test("target=_blank anchors always carry rel=noopener noreferrer", async () => {
  for (const node of [
    h(BreadcrumbLink, { href: "https://example.com", target: "_blank" }, () => "Home"),
    h(NavigationMenuLink, { href: "https://example.com", target: "_blank", rel: "nofollow" }, () => "Docs"),
    h(PaginationLink, { page: 2, href: "/page/2", target: "_blank" }),
    h(HoverCard, null, () => h(HoverCardTrigger, { href: "https://example.com", target: "_blank" }, () => "@suraj")),
  ]) {
    const out = await render(node);
    assert.match(out, /target="_blank"/, out);
    assert.match(out, /rel="[^"]*noopener[^"]*noreferrer[^"]*"/, out);
  }
  const sameTab = await render(
    h(BreadcrumbLink, { href: "/docs", rel: "nofollow" }, () => "Docs"),
  );
  assert.match(sameTab, /rel="nofollow"/);
  assert.doesNotMatch(sameTab, /noopener/);
});

test("Avatar image sends no Referer", async () => {
  const out = await render(
    h(Avatar, { name: "Suraj Sanwal", src: "https://example.com/avatar.png" }),
  );
  assert.match(out, /referrerpolicy="no-referrer"/);
});
