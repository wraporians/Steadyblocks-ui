import { useState } from "react";
import { Questionnaire } from "../src/index.js";
import type { QuestionnaireAnswers } from "@steadyblocks/core";
export default { title: "Components/Questionnaire", component: Questionnaire };
export const Stepped = () => {
  const [result, setResult] = useState("");
  return (
    <div>
      <Questionnaire title="Onboarding questions" submitLabel="Save answers"
        onSubmit={(answers: QuestionnaireAnswers) => setResult(JSON.stringify(answers))}
        questions={[
          { id: "role", label: "Your role?", type: "single", required: true,
            options: [{ value: "dev", label: "Developer" }, { value: "pm", label: "Product manager" }] },
          { id: "tools", label: "Tools you use", type: "multiple",
            options: [{ value: "react", label: "React" }, { value: "vue", label: "Vue" }] },
          { id: "notes", label: "Anything else?", type: "text", placeholder: "Optional" },
        ]} />
      <p>{result || "Required first question blocks Next until answered."}</p>
    </div>
  );
};
export const Empty = () => <Questionnaire title="Onboarding questions" questions={[]} />;
