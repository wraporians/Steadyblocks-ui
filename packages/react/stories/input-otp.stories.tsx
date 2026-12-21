import { useState } from "react";
import { InputOTP } from "../src/index.js";
export default { title: "Components/InputOTP", component: InputOTP };
export const Default = () => <InputOTP label="Verification code" description="Enter the 6-digit code we sent you." required />;
export const Filled = () => <InputOTP label="Verification code" defaultValue="123456" />;
export const FourDigits = () => <InputOTP label="PIN" length={4} description="Paste works — one input, segment display." />;
export const WithError = () => <InputOTP label="Verification code" defaultValue="123" error="That code is incomplete or expired." />;
export const Disabled = () => <InputOTP label="Verification code" defaultValue="123456" disabled />;
export const Controlled = () => {
  const [value, setValue] = useState("");
  const [done, setDone] = useState(false);
  return (
    <div>
      <InputOTP label="Verification code" value={value} onValueChange={setValue} onComplete={() => setDone(true)} />
      <p>Code: {value || "(empty)"}{done ? " — complete" : ""}</p>
    </div>
  );
};
