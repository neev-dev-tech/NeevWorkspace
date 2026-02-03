import { IsString, IsOptional, IsBoolean, IsArray } from 'class-validator';

export class UpdatePolicyTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  framework?: string;

  @IsString()
  @IsOptional()
  templateContent?: string;

  @IsArray()
  @IsOptional()
  sections?: string[];

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  @IsString()
  @IsOptional()
  version?: string;
}
