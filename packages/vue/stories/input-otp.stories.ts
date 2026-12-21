import { h, ref } from "vue";
import { InputOTP } from "../src/index.js";
export default { title: "Components/InputOTP", component: InputOTP };
export const Default = () => h(InputOTP, { label: "Verification code", description: "Enter the 6-digit code we sent you.", required: true });
export const Filled = () => h(InputOTP, { label: "Verification code", defaultValue: "123456" });
export const FourDigits = () => h(InputOTP, { label: "PIN", length: 4, description: "Paste works — one input, segment display." });
export const WithError = () => h(InputOTP, { label: "Verification code", defaultValue: "123", error: "That code is incomplete or expired." });
export const Disabled = () => h(InputOTP, { label: "Verification code", defaultValue: "123456", disabled: true });
export const Controlled = () => {
  const value = ref("");
  const done = ref(false);
  return () => h("div", null, [
    h(InputOTP, {
      label: "Verification code", modelValue: value.value,
      "onUpdate:modelValue": (v: string) => { value.value = v; },
      onComplete: () => { done.value = true; },
    }),
    h("p", null, `Code: ${value.value || "(empty)"}${done.value ? " — complete" : ""}`),
  ]);
};
