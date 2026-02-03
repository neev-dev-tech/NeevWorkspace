import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';
import { CreateReviewDto } from './dto/review.dto';

@Controller('reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReviewsController {
    constructor(private reviewsService: ReviewsService) { }

    @Post(':evidenceId')
    @Roles('INTERNAL_AUDITOR', 'EXTERNAL_AUDITOR')
    async create(
        @Param('evidenceId') evidenceId: string,
        @Body() dto: CreateReviewDto,
        @Req() req: any,
    ) {
        return this.reviewsService.createReview(evidenceId, dto.decision, dto.comments, req.user);
    }

    @Get('evidence/:evidenceId')
    async getByEvidence(@Param('evidenceId') evidenceId: string) {
        return this.reviewsService.getByEvidence(evidenceId);
    }
}
