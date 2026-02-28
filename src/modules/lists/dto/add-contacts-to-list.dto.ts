import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export class AddContactsToListDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  contactIds: string[];
}