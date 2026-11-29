import { IsIn, IsInt, IsISO8601, IsOptional, IsString, Min, MinLength } from 'class-validator';

export const GOAL_KINDS = ['lessons', 'minutes', 'course', 'streak'] as const;
export type GoalKind = (typeof GOAL_KINDS)[number];

export class CreateGoalDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsIn([...GOAL_KINDS])
  kind: GoalKind;

  @IsInt()
  @Min(1)
  target: number;

  @IsOptional()
  @IsString()
  courseId?: string;

  @IsOptional()
  @IsISO8601()
  deadline?: string;
}

export class UpdateGoalDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsOptional()
  @IsIn([...GOAL_KINDS])
  kind?: GoalKind;

  @IsOptional()
  @IsInt()
  @Min(1)
  target?: number;

  @IsOptional()
  @IsString()
  courseId?: string;

  @IsOptional()
  @IsISO8601()
  deadline?: string;
}
