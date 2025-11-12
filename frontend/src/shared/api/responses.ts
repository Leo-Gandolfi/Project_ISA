export interface JobAgentResponse {
    reply: string;
    jobData: any;
    missingFields: string[];
    done: boolean;
}

export interface ResumeAgentReply {
    success: boolean;
    type: 'resume';
    reply: string;
    resumeData: any;
    missingFields: string[];
    done: boolean;
}

export interface ResumeAgentResponse {
    sessionId: string;
    reply: ResumeAgentReply;
}

export interface ApiSuccess<T = unknown> {
    message: string;
    code?: string;
    status?: number;
    data?: T;
}
