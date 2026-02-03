import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';

export class CreateEvidenceDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    controlId: string;

    @IsString()
    @IsNotEmpty()
    fileUrl: string;

    @IsString()
    @IsNotEmpty()
    fileHash: string;
}

export class UpdateStatusDto {
    @IsEnum(['INTERNAL_APPROVED', 'INTERNAL_REJECTED', 'EXTERNAL_ACCEPTED', 'NON_COMPLIANT'])
    status: string;
}
