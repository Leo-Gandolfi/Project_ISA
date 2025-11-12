import { Injectable } from "@nestjs/common";
import { jobMemory, runJobAgent, runLangGraphAgent } from "./langgraph-agent";
import { JobAgentResponse } from "./job-agent-response";
import { runResumeAgent } from "./resume-agent";


@Injectable()
export class AgentService {
  async handleGeneric(question: string) {
    return await runLangGraphAgent(question);
  }

  async handleJob(sessionId: string, message: string) {
    const result: JobAgentResponse = await runJobAgent(message, sessionId);

    return {
      success: true,
      type: "job",
      reply: result.reply,
      jobData: result.jobData ?? {},
      missingFields: result.missingFields ?? [],
      done: result.done ?? false,
    };
  }

  async handleResume(sessionId: string, pdfBase64: string) {
    const result = await runResumeAgent(pdfBase64, sessionId);

    return {
      success: true,
      type: "resume",
      reply: result.reply,
      resumeData: result.resumeData ?? {},
      missingFields: result.missingFields ?? [],
      done: result.done ?? false,
    };
  }

  clearSession(sessionId: string) {
    jobMemory.delete(sessionId);
  }
}
