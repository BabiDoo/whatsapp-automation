import { IsOptional, IsString, IsUUID } from 'class-validator';

export class ImportContactsDto {
    @IsOptional()
    @IsString()
    listName?: string;

    @IsOptional()
    @IsUUID('4')
    listId?: string;
}