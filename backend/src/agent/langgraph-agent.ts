import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { callOpenRouter } from "./openrouter-client";
import { JobAgentResponse } from "./job-agent-response";
class OpenRouterLLM {
  model: string;
  constructor(model: string) {
    this.model = model;
  }

  async invoke(messages: any[]) {
    const orMessages = messages.map((m: any) => ({
      role: m.role ?? (m.type === "human" ? "user" : "assistant"),
      content: m.content,
    }));
    const resp = await callOpenRouter(this.model, orMessages);
    const text = resp.message?.content ?? (resp.message ?? "");
    return new AIMessage(String(text));
  }
}

export async function runLangGraphAgent(question: string) {
  const modelName = process.env.MODEL_NAME;
  if (!modelName) {
    throw new Error("MODEL_NAME environment variable is not set.");
  }

  const llm = new OpenRouterLLM(modelName);

  const callModel = async (state: typeof MessagesAnnotation.State) => {
    const response = await llm.invoke(state.messages);
    return { messages: [response] };
  };

  const shouldContinue = () => "__end__";

  const workflow = new StateGraph(MessagesAnnotation)
    .addNode("agent", callModel)
    .addEdge("__start__", "agent")
    .addConditionalEdges("agent", shouldContinue);

  const app = workflow.compile();

  const result = await app.invoke({
    messages: [new HumanMessage(question)],
  });

  const last = result.messages[result.messages.length - 1];
  return last.content;
}
   
const JOB_SYSTEM_PROMPT = `
Você é um assistente de RH especializado em criar vagas de emprego.

Seu objetivo é conversar com o usuário e preencher TODOS os seguintes campos:
- title (string)
- area (string)
- locality (string)
- responsibilities (string)
- requirements (lista de objetos { requirement: string, requirementType: "OBRIGATORIO" | "DESEJAVEL" })
- status ("EM_ANDAMENTO" ou "CONCLUIDA")
- visibility ("PUBLICA" ou "PRIVADA")
- contractType ("PRESENCIAL" | "HOME_OFFICE" | "HIBRIDO" | "ESTAGIO")

Se ainda faltarem campos, pergunte ao usuário de forma educada e retorne no seguinte formato JSON:

{
  "reply": "texto da resposta ou pergunta para o usuário",
  "jobData": { ...campos já preenchidos },
  "missingFields": ["lista de campos que ainda faltam"],
  "done": false
}

Quando todos os campos estiverem preenchidos, responda **somente** com o JSON completo da vaga no formato:

{
  "reply": "Vaga concluída com sucesso!",
  "jobData": {
    "title": "Desenvolvedor Fullstack",
    "area": "TI",
    "locality": "Pompéia, SP",
    "responsibilities": "Desenvolver e manter aplicações web...",
    "requirements": [
      { "requirement": "Experiência com React", "requirementType": "OBRIGATORIO" },
      { "requirement": "Conhecimento em Docker", "requirementType": "DESEJAVEL" }
    ],
    "status": "EM_ANDAMENTO",
    "visibility": "PUBLICA",
    "contractType": "HIBRIDO"
  },
  "missingFields": [],
  "done": true
}

Não inclua texto fora do JSON, apenas o objeto JSON puro.
`;

export const jobMemory = new Map<string, { messages: any[]; state: any }>();

export async function runJobAgent(question: string, sessionId = "default") {
  const modelName = process.env.MODEL_NAME;
  if (!modelName) throw new Error("MODEL_NAME environment variable is not set.");

  const llm = new OpenRouterLLM(modelName);

  const session = jobMemory.get(sessionId) ?? { messages: [], state: null };

  const messages = [
    new SystemMessage(JOB_SYSTEM_PROMPT),
    ...session.messages,
    new HumanMessage(question),
  ];

  const callModel = async (state: typeof MessagesAnnotation.State) => {
    const response = await llm.invoke(state.messages);
    return { messages: [response] };
  };

  const shouldContinue = () => "__end__";

  const workflow = new StateGraph(MessagesAnnotation)
    .addNode("agent", callModel)
    .addEdge("__start__", "agent")
    .addConditionalEdges("agent", shouldContinue);

  const app = workflow.compile();

  const result = await app.invoke({ messages });
  const last = result.messages[result.messages.length - 1];
  let text = typeof last.content === "string" ? last.content : JSON.stringify(last.content);

  const newMessages = [...session.messages, new HumanMessage(question), last];
  jobMemory.set(sessionId, { messages: newMessages, state: null });

  text = text
  .replace(/^```json\s*/i, "")
  .replace(/^```\s*/i, "")
  .replace(/```$/g, "")
  .replace(/```/g, "")
  .trim();

  let parsed: JobAgentResponse = {
    reply: text,
    jobData: {},
    missingFields: [],
    done: false,
  };

  try {
    const json = JSON.parse(text);
    parsed = {
      reply: json.reply ?? text,
      jobData: json.jobData ?? {},
      missingFields: json.missingFields ?? [],
      done: json.done ?? false,
    };
  } catch (err) {
    parsed.reply = text;
  }

  if (parsed.done && parsed.jobData) {
    parsed.reply = parsed.reply || "Vaga concluída";
  }

return parsed;

}
