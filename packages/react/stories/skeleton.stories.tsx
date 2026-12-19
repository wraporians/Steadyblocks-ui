import { Skeleton } from "../src/index.js";
export default { title: "Components/Skeleton", component: Skeleton };
export const CardLoading = () => (
  <div aria-busy="true" style={{ display: "grid", gap: 10, maxWidth: 320 }}>
    <Skeleton variant="circular" width={40} />
    <Skeleton variant="text" width="70%" />
    <Skeleton variant="text" width="45%" />
    <Skeleton height={96} />
  </div>
);
