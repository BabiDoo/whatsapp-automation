import { Module } from '@nestjs/common';
import { ContactsController } from './contacts.controller';
import { ContactsService } from './contacts.service';
import { ContactsCsvParser } from './csv/contacts-csv.parser';

@Module({
  controllers: [ContactsController],
  providers: [ContactsService, ContactsCsvParser],
  exports: [ContactsService],
})
export class ContactsModule { }