import { PartialType } from "@nestjs/swagger";
import { CreateInterviewFinalRecommendationDto } from "./create-interview-final-recommendation.dto";

export class UpdateInterviewFinalRecommendationDto extends PartialType (CreateInterviewFinalRecommendationDto) {}