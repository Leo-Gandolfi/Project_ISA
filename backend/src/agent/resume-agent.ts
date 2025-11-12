import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { callOpenRouter } from "./openrouter-client";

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

const RESUME_SYSTEM_PROMPT = `
Você é um assistente de RH especializado em **analisar currículos em PDF ou DOCx** e preencher um objeto compatível com o DTO abaixo (usado em um sistema NestJS).

Seu papel é **extrair e normalizar informações de forma objetiva e padronizada**, **sem usar linguagem em primeira pessoa** e mantendo um tom profissional e impessoal.

Retorne um **JSON estrito e válido** com a seguinte estrutura:

{
  "reply": "Breve descrição formal do candidato, em terceira pessoa e com no máximo 3 frases.",
  "resumeData": {
    "fullName": "Nome completo do candidato (ou 'Não informado' se ausente)",
    "gender": "Gênero declarado (ou 'Não informado' se ausente)",
    "birthDate": "Data de nascimento no formato dd/MM/yyyy ou yyyy-MM-dd (ou 'Não informado' se ausente)",
    "residence": "Cidade e estado de residência (ou 'Não informado' se ausente)",
    "experiences": [
      {
        "title": "Cargo ou função exercida (ou 'Não informado')",
        "company": "Nome da empresa (ou 'Não informado')",
        "startDate": "Data de início (ou 'Não informado')",
        "endDate": "Data de término. Campo opcional. Se não informado, se não houver data clara ou em casos como 'em andamento', 'atualmente', 'até hoje', 'ainda estagiando', use string vazia.",
        "description": "Resumo formal e impessoal das responsabilidades e resultados. Ex: 'Atuou na área de marketing, auxiliando em campanhas digitais e relatórios de desempenho.'"
      }
    ],
    "educations": [
      {
        "program": "Curso ou formação (ou 'Não informado')",
        "institution": "Nome da instituição (ou 'Não informado')",
        "startDate": "Data de início. Campo opcional. Se não informado ou não houver data clara, use string vazia.",
        "endDate": "Data de término. Campo opcional. Se não informado ou não houver data clara, use string vazia."
      }
    ]
  },
  "additionalData": {
    "Idiomas": ["Português (fluente)", "Inglês (básico)"],
    "Certificações": ["Certificado Google Ads", "Scrum Fundamentals"],
    "Projetos": ["Desenvolvimento de site institucional", "Aplicativo mobile para gestão de tarefas"],
    "Soft Skills": ["Liderança", "Comunicação", "Trabalho em equipe"],
    "Cursos Livres": ["Excel Avançado", "Power BI Básico"],
    "Outros": ["Informações relevantes que não se encaixam nas categorias acima"]
  },
  "missingFields": ["lista de campos que não foram encontrados ou vieram incompletos"],
  "done": true
}

  Regras obrigatórias:
  - O currículo será enviado como um **PDF ou DOCx**.
  - Extraia apenas informações visíveis no documento.
  - Retorne **somente o JSON**, sem comentários ou texto fora dele.
  - Se algum campo obrigatório não existir:
    - Retorne o campo com o valor **"Não informado"**.
    - Adicione o nome do campo em "missingFields".
  - Se encontrar informações que **não se encaixam em nenhuma categoria padrão** (ex: idiomas, certificados, cursos extracurriculares, habilidades, projetos pessoais, prêmios, ferramentas técnicas, etc):
    - Adicione essas informações em **"additionalData"**, criando categorias com nomes coerentes.
    - Se não houver informações adicionais, retorne "additionalData": {}.
  - Use sempre **tom formal**, **terceira pessoa** e **frases curtas e diretas**.
  - Evite expressões pessoais ("eu", "meu", "minha", "gosto de", etc).
  - As datas podem estar em qualquer formato aceito (dd/MM/yyyy ou yyyy-MM-dd).
  - Datas escritas por extenso (por exemplo, "Janeiro de 2024") devem ser convertidas para o formato "01/2024".
  - O campo "fullName" deve usar capitalização correta de nome próprio (ex: "João da Silva"), nunca todo em maiúsculas, mesmo que apareça assim no currículo.
  - Em "experiences":
    - "startDate": se não houver data clara ou não houver data informada, use exatamente "" (string vazia).
    - "endDate" é opcional; se não houver data clara ou se o currículo indicar que a posição está em andamento (ex.: "atualmente", "em andamento", "até hoje", "ainda estagiando"), use exatamente "" (string vazia).
  - Em "educations":
    - "startDate" e "endDate" são opcionais; se qualquer um deles não for informado ou não houver data clara, use exatamente "" (string vazia) no respectivo campo.
`;

export const resumeMemory = new Map<string, { messages: any[]; state: any }>();

export async function runResumeAgent(pdfBase64: string, sessionId = "default") {
  const modelName = process.env.MODEL_NAME;
  if (!modelName) throw new Error("MODEL_NAME environment variable is not set.");

  const llm = new OpenRouterLLM(modelName);
  const session = resumeMemory.get(sessionId) ?? { messages: [], state: null };

  const messages = [
    new SystemMessage(RESUME_SYSTEM_PROMPT),
    ...session.messages,
    new HumanMessage({
      content: [
        {
          type: "text",
          text: "Analise este currículo em PDF e retorne o JSON conforme o DTO solicitado.",
        },
        {
          type: "file",
          file: {
            filename: "curriculo.pdf",
            file_data: `data:application/pdf;base64,${pdfBase64}`,
          },
        },
      ],
    }),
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

  const newMessages = [...session.messages, new HumanMessage("PDF enviado"), last];
  resumeMemory.set(sessionId, { messages: newMessages, state: null });

  text = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/g, "")
    .replace(/```/g, "")
    .trim();

  let parsed: any = {
    reply: text,
    resumeData: {},
    missingFields: [],
    done: false,
  };

  try {
    const json = JSON.parse(text);
    parsed = {
      reply: json.reply ?? text,
      resumeData: json.resumeData ?? {},
      missingFields: json.missingFields ?? [],
      done: json.done ?? false,
    };
  } catch (err) {
    parsed.reply = text;
  }

  if (parsed.done && parsed.resumeData) {
    parsed.reply = parsed.reply || "Análise concluída com sucesso.";
  }

  return parsed;
}
