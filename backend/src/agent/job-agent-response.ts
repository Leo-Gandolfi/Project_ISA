import { ContractType, JobStatus, Visibility } from "generated/prisma";

export interface RequirementItem {
  requirement: string;
  requirementType: "OBRIGATORIO" | "DESEJAVEL";
}

export interface JobData {
  title?: string;
  area?: string;
  locality?: string;
  responsibilities?: string;
  requirements?: RequirementItem[];
  status?: JobStatus;
  visibility?: Visibility;
  contractType?: ContractType;
}

export interface JobAgentResponse {
  reply: string;
  jobData?: JobData;
  missingFields?: string[];
  done?: boolean;
}
