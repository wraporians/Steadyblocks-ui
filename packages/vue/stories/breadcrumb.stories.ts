import { h } from "vue";
import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../src/index.js";
export default { title: "Components/Breadcrumb", component: Breadcrumb };
export const Items = () =>
  h(Breadcrumb, { items: [{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing", current: true }] });
export const Parts = () =>
  h(Breadcrumb, null, () =>
    h(BreadcrumbList, null, () => [
      h(BreadcrumbItem, null, () => h(BreadcrumbLink, { href: "/" }, () => "Home")),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () => h(BreadcrumbLink, { href: "/docs" }, () => "Docs")),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () => h(BreadcrumbPage, null, () => "Breadcrumb")),
    ]),
  );
export const Collapsed = () =>
  h(Breadcrumb, {
    maxItems: 4,
    items: [
      { label: "Home", href: "/" }, { label: "Projects", href: "/projects" },
      { label: "Steadyblocks", href: "/projects/steadyblocks" }, { label: "Settings", href: "/projects/steadyblocks/settings" },
      { label: "Billing", href: "/projects/steadyblocks/settings/billing" }, { label: "Invoices", current: true },
    ],
  });
export const CustomSeparator = () =>
  h(Breadcrumb, { separator: "›", items: [{ label: "Home", href: "/" }, { label: "Profile", current: true }] });
export const EllipsisPart = () =>
  h(Breadcrumb, null, () =>
    h(BreadcrumbList, null, () => [
      h(BreadcrumbItem, null, () => h(BreadcrumbLink, { href: "/" }, () => "Home")),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () => h(BreadcrumbEllipsis)),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () => h(BreadcrumbPage, null, () => "Current")),
    ]),
  );
