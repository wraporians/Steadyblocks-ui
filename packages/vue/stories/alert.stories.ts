import { h } from "vue";
import { Alert, AlertDescription, AlertTitle } from "../src/index.js";
export default { title: "Components/Alert", component: Alert };
export const Info = () => h(Alert, { title: "New version available", description: "Refresh to get the latest components." });
export const Variants = () =>
  h("div", { style: "display:grid;gap:12px;max-width:560px" }, [
    h(Alert, { variant: "info", title: "Heads up", description: "Your trial ends in 3 days." }),
    h(Alert, { variant: "success", title: "Saved", description: "Your changes are live." }),
    h(Alert, { variant: "warning", title: "Storage almost full", description: "You have used 92% of your storage." }),
    h(Alert, { variant: "danger", title: "Payment failed", description: "Your card was declined. Update it to keep your plan." }),
  ]);
export const Parts = () =>
  h(Alert, { variant: "warning" }, () => [
    h(AlertTitle, null, () => "Storage almost full"),
    h(AlertDescription, null, () => "Delete unused exports or upgrade your plan."),
  ]);
