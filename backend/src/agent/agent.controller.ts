import { Body, Controller, Get, Post, Query, UploadedFile, UseInterceptors } from "@nestjs/common";
import { AgentService } from "./agent.service";
import { randomUUID } from "crypto";
import { ApiOperation } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller("agent")
export class AgentController {
  constructor(private readonly agentService: AgentService) { }

  @Post()
  @ApiOperation({ summary: "Send a message to the agent" })
  async handleGeneric(@Body("message") message: string) {
    const reply = await this.agentService.handleGeneric(message);
    return { reply };
  }

  @Post("job")
  @ApiOperation({ summary: "Send a message to the job agent (session-based)" })
  async handleJobConversation(
    @Body("message") message: string,
    @Query("sessionId") sessionId?: string,
  ) {
    if (!sessionId) {
      sessionId = randomUUID();
    }

    const reply = await this.agentService.handleJob(sessionId, message);

    if (reply.done) {
      this.agentService.clearSession(sessionId);
    }

    return { sessionId, reply };
  }

  @Post("resume")
  @ApiOperation({
    summary: 'Upload a resume for AI-powered extraction into structured fields and additional insights',
  })
  @UseInterceptors(FileInterceptor("file"))
  async handleResume(
    @UploadedFile() file: Express.Multer.File,
    @Query("sessionId") sessionId?: string,
  ) {
    if (!sessionId) {
      sessionId = randomUUID();
    }

    const base64File = file.buffer.toString("base64");
    const reply = await this.agentService.handleResume(sessionId, base64File);

    if (reply.done) {
      this.agentService.clearSession(sessionId);
    }

    return { sessionId, reply };
  }

}
