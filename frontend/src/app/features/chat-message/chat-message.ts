import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AgentService } from '@services/agent.service';
import { JobAgentResponse } from '@shared/api/responses';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

@Component({
  selector: 'app-chat-message',
  standalone: true,
  imports: [CommonModule, ButtonModule, InputTextModule, FormsModule],
  templateUrl: './chat-message.html',
  styleUrl: './chat-message.scss',
})
export class ChatMessageComponent implements OnInit {
  @Output() closeChat = new EventEmitter<void>();
  @Output() suggestionAccepted = new EventEmitter<any>();

  messages: Message[] = [];
  userInput = '';
  isLoading = false;
  sessionId = '';
  finalJobData: any = null;

  constructor(private readonly agentService: AgentService) {}

  ngOnInit(): void {
    this.sessionId = crypto.randomUUID();
    this.sendMessage('Olá');
  }

  sendMessage(messageText?: string): void {
    const textToSend = messageText || this.userInput.trim();
    if (!textToSend) return;

    if (!messageText) {
      this.messages.push({ sender: 'user', text: textToSend });
    }

    this.isLoading = true;
    this.userInput = '';

    this.agentService.sendJobMessage({ message: textToSend, sessionId: this.sessionId }).subscribe({
      next: (response: JobAgentResponse) => {
        let replyText = 'Ocorreu um erro ao processar a resposta.';

        if (response && response.reply) {
          if (typeof response.reply === 'string') {
            replyText = response.reply;
          } else if (typeof response.reply === 'object') {
            replyText = JSON.stringify(response.reply, null, 2);
          }
        }

        this.messages.push({ sender: 'bot', text: replyText });

        if (response.done) {
          this.finalJobData = response.jobData;
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.messages.push({
          sender: 'bot',
          text: 'Desculpe, ocorreu um erro na comunicação. Por favor, tente novamente.',
        });
        console.error('Erro ao comunicar com o agente', err);
        this.isLoading = false;
      },
    });
  }

  onClose(): void {
    this.closeChat.emit();
  }

  acceptSuggestion(): void {
    if (this.finalJobData) {
      this.suggestionAccepted.emit(this.finalJobData);
    }
    this.onClose();
  }
}
