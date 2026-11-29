import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class TutorDiagramDto {
  @IsString()
  @MinLength(2)
  @MaxLength(2000)
  topic: string;

  @IsOptional()
  @IsString()
  lessonId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  context?: string;

  @IsOptional()
  @IsString()
  providerId?: string;

  @IsOptional()
  @IsString()
  model?: string;
}
