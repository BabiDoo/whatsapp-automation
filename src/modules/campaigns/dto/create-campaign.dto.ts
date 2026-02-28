import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { ProviderType } from '@prisma/client';

export class CreateCampaignDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsNotEmpty()
    message: string;

    @IsInt()
    @Min(0)
    delayMinSeconds: number;

    @IsInt()
    @Min(0)
    @Max(24 * 60 * 60)
    delayMaxSeconds: number;

    @IsString()
    @IsNotEmpty()
    listId: string;

    @IsEnum(ProviderType)
    @IsOptional()
    provider?: ProviderType;
}