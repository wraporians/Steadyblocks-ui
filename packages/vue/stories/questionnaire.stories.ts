import { defineComponent, h, ref } from "vue";
import { Questionnaire } from "../src/index.js";
export default { title: "Components/Questionnaire", component: Questionnaire };
export const Stepped = () => defineComponent({
  setup() {
    const result = ref("");
    return () => h("div", null, [
      h(Questionnaire, {
        title: "Onboarding questions", submitLabel: "Save answers",
        onSubmit: (answers: Record<string, unknown>) => {
          result.value = JSON.stringify(answers);
        },
        questions: [
          { id: "role", label: "Your role?", type: "single", required: true,
            options: [{ value: "dev", label: "Developer" }, { value: "pm", label: "Product manager" }] },
          { id: "tools", label: "Tools you use", type: "multiple",
            options: [{ value: "react", label: "React" }, { value: "vue", label: "Vue" }] },
          { id: "notes", label: "Anything else?", type: "text", placeholder: "Optional" },
        ],
      }),
      h("p", null, result.value || "Required first question blocks Next until answered."),
    ]);
  },
});
export const Empty = () => h(Questionnaire, { title: "Onboarding questions", questions: [] });
