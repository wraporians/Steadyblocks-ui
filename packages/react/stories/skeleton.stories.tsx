import { useEffect, useState } from "react";
import { Skeleton, SkeletonRegion } from "../src/index.js";
export default { title: "Components/Skeleton", component: Skeleton };
export const CardLoading = () => (
  <div aria-busy="true" style={{ display: "grid", gap: 10, maxWidth: 320 }}>
    <Skeleton variant="circular" width={40} />
    <Skeleton variant="text" width="70%" />
    <Skeleton variant="text" width="45%" />
    <Skeleton height={96} />
  </div>
);

export const Handoff = () => {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{ maxWidth: 320 }}>
      <SkeletonRegion
        loading={loading}
        label="Loading profile"
        minHeight={96}
        fallback={(
          <div style={{ display: "grid", gap: 10 }}>
            <Skeleton variant="circular" width={40} />
            <Skeleton variant="text" width="70%" />
            <Skeleton variant="text" width="45%" />
          </div>
        )}
      >
        <div style={{ display: "grid", gap: 10 }}>
          <strong>Suraj Sanwal</strong>
          <span>Senior Experience Engineer</span>
          <span>Delhi NCR</span>
        </div>
      </SkeletonRegion>
    </div>
  );
};
