import { IsString, IsEnum, MinLength } from 'class-validator';

export class CreateReviewDto {
    @IsEnum(['APPROVE', 'REJECT'])
    decision: 'APPROVE' | 'REJECT';

    @IsString()
    @MinLength(10, { message: 'Comment must be at least 10 characters' })
    comments: string;
}
