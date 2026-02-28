import { IsOptional, IsString } from 'class-validator';

export class StartCampaignDto {
    @IsString()
    @IsOptional()
    listId?: string;
}