import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/review.dto';
export declare class ReviewsController {
    private reviewsService;
    constructor(reviewsService: ReviewsService);
    create(evidenceId: string, dto: CreateReviewDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        decision: import(".prisma/client").$Enums.ReviewDecision;
        comments: string;
        evidenceId: string;
        reviewerId: string;
    }>;
    getByEvidence(evidenceId: string): Promise<({
        reviewer: {
            fullName: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
    } & {
        id: string;
        createdAt: Date;
        decision: import(".prisma/client").$Enums.ReviewDecision;
        comments: string;
        evidenceId: string;
        reviewerId: string;
    })[]>;
}
