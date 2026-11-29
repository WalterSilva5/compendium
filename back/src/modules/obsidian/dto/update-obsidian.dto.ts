import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateObsidianDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  vault?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  subdir?: string;
}
