import { Alert, AlertDescription, AlertTitle } from "../src/index.js";
export default { title: "Components/Alert", component: Alert };
export const Info = () => <Alert title="New version available" description="Refresh to get the latest components." />;
export const Variants = () => (
  <div style={{ display: "grid", gap: 12, maxWidth: 560 }}>
    <Alert variant="info" title="Heads up" description="Your trial ends in 3 days." />
    <Alert variant="success" title="Saved" description="Your changes are live." />
    <Alert variant="warning" title="Storage almost full" description="You have used 92% of your storage." />
    <Alert variant="danger" title="Payment failed" description="Your card was declined. Update it to keep your plan." />
  </div>
);
export const Parts = () => (
  <Alert variant="warning">
    <AlertTitle>Storage almost full</AlertTitle>
    <AlertDescription>Delete unused exports or upgrade your plan.</AlertDescription>
  </Alert>
);
