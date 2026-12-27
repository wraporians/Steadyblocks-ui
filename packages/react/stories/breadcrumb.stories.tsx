import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../src/index.js";
export default { title: "Components/Breadcrumb", component: Breadcrumb };
export const Items = () => (
  <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing", current: true }]} />
);
export const Parts = () => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbLink href="/docs">Docs</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);
export const Collapsed = () => (
  <Breadcrumb
    maxItems={4}
    items={[
      { label: "Home", href: "/" }, { label: "Projects", href: "/projects" },
      { label: "Steadyblocks", href: "/projects/steadyblocks" }, { label: "Settings", href: "/projects/steadyblocks/settings" },
      { label: "Billing", href: "/projects/steadyblocks/settings/billing" }, { label: "Invoices", current: true },
    ]}
  />
);
export const CustomSeparator = () => (
  <Breadcrumb separator="›" items={[{ label: "Home", href: "/" }, { label: "Profile", current: true }]} />
);
export const EllipsisPart = () => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Current</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);
