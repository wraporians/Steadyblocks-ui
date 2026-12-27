import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import {
  Field, InputGroup, InputOTP, NativeSelect, Slider, SteadyblocksProvider,
} from "../src/index.js";

const countries = [
  { value: "in", label: "India" },
  { value: "ae", label: "United Arab Emirates" },
  { value: "sg", label: "Singapore", disabled: true },
  { value: "us", label: "United States" },
];

export default { title: "Components/FormAdvanced" };
export const All = () => {
  const [code, setCode] = useState("");
  const [country, setCountry] = useState("");
  const [volume, setVolume] = useState(40);
  return (
    <SteadyblocksProvider>
      <View style={{ padding: 16, gap: 16 }}>
        <Field label="Email" description="Work email only." required>
          <TextInput
            keyboardType="email-address"
            autoComplete="email"
            style={{ minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12 }}
          />
        </Field>
        <InputGroup label="Price" prefix="$" prefixLabel="US dollars" suffix="USD" keyboardType="decimal-pad" placeholder="0.00" />
        <InputOTP label="Verification code" value={code} onValueChange={setCode} description="One input, segment display; SMS autofill works." />
        <NativeSelect label="Country" placeholder="Choose a country" options={countries} value={country} onValueChange={setCountry} required />
        <Slider label="Volume" unit="%" value={volume} onValueChange={setVolume} description="Adjustable: VoiceOver/TalkBack increment and decrement." />
        <Text>Code {code || "(empty)"} · Country {country || "(none)"} · Volume {volume}%</Text>
      </View>
    </SteadyblocksProvider>
  );
};
export const States = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Field label="Display name" error="Enter a display name." required>
        <TextInput style={{ minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12 }} />
      </Field>
      <InputGroup label="Weight" suffix="kg" suffixLabel="kilograms" error="Enter a weight above zero." defaultValue="0" keyboardType="decimal-pad" />
      <InputOTP label="Verification code" defaultValue="123" error="That code is incomplete or expired." />
      <NativeSelect label="Country" placeholder="Choose a country" options={countries} error="Choose a country to continue." required />
      <Slider label="Budget share" unit="%" defaultValue={90} error="Keep this at 80% or below." />
      <Slider label="Volume (disabled)" unit="%" defaultValue={40} disabled />
      <NativeSelect label="Country (disabled)" options={countries} defaultValue="in" disabled />
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Field label="Workspace" orientation="horizontal">
        <TextInput defaultValue="Steadyblocks" style={{ minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12 }} />
      </Field>
      <InputOTP label="PIN" length={4} defaultValue="1234" />
      <Slider label="Brightness" unit="%" step={10} defaultValue={70} />
    </View>
  </SteadyblocksProvider>
);
