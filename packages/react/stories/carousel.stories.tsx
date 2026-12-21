import { useState } from "react";
import { Carousel } from "../src/index.js";
export default { title: "Components/Carousel", component: Carousel };
const items = [
  { id: "alpha", title: "Alpha", description: "First featured project." },
  { id: "beta", title: "Beta", description: "Second featured project." },
  { id: "gamma", title: "Gamma", description: "Third featured project." },
];
export const Controlled = () => {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <Carousel label="Featured projects" items={items} index={index}
        onIndexChange={setIndex} />
      <p>Index: {index} — dot controls use roving tabindex and arrows.</p>
    </div>
  );
};
export const LoopAutoPlay = () => (
  <Carousel label="Featured projects" items={items} loop autoPlay={5000} />
);
