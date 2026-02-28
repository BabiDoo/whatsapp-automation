import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { Contact } from '@prisma/client';
import { CreateContactDto } from './dto/create-contact.dto';
import { ImportContactsDto } from './dto/import-contacts.dto';
import {
  ContactsCsvParser,
  ParsedContactCsvRow,
} from './csv/contacts-csv.parser';

@Injectable()
export class ContactsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: ContactsCsvParser,
  ) { }

  normalizePhone(phone: string): string {
    const digitsOnly = phone.replace(/\D/g, '');

    if (!digitsOnly) {
      throw new BadRequestException('Telefone inválido.');
    }

    return digitsOnly;
  }

  async create(dto: CreateContactDto) {
    const normalizedPhone = this.normalizePhone(dto.phone);

    const existingContact = await this.prisma.contact.findUnique({
      where: { normalizedPhone },
    });

    if (existingContact) {
      throw new BadRequestException('Já existe um contato com esse telefone.');
    }

    return this.prisma.contact.create({
      data: {
        name: dto.name,
        phone: dto.phone,
        normalizedPhone,
        notes: dto.notes,
      },
    });
  }

  async findAll() {
    return this.prisma.contact.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
    });

    if (!contact) {
      throw new NotFoundException('Contato não encontrado.');
    }

    return contact;
  }

  async importCsv(file: Express.Multer.File, dto: ImportContactsDto) {
    if (!file) {
      throw new BadRequestException('Arquivo CSV é obrigatório.');
    }

    const parsedRows = this.csvParser.parse(file.buffer);

    const importedContacts: Contact[] = [];
    const duplicatedContacts: Contact[] = [];
    const invalidRows: any[] = [];

    for (let i = 0; i < parsedRows.length; i++) {
      const row = parsedRows[i];

      try {
        const result = await this.upsertContactFromCsvRow(row);
        if (result.created) {
          importedContacts.push(result.contact);
        } else {
          duplicatedContacts.push(result.contact);
        }
      } catch (error) {
        invalidRows.push({
          row: i + 2,
          name: row.name,
          phone: row.phone,
          error:
            error instanceof Error ? error.message : 'Erro desconhecido na linha',
        });
      }
    }

    let targetListId: string | null = null;

    if (dto.listId) {
      const list = await this.prisma.contactList.findUnique({
        where: { id: dto.listId },
      });

      if (!list) {
        throw new NotFoundException('Lista informada não foi encontrada.');
      }

      targetListId = list.id;
    }

    if (!targetListId && dto.listName) {
      const createdList = await this.prisma.contactList.create({
        data: {
          name: dto.listName,
        },
      });

      targetListId = createdList.id;
    }

    if (targetListId) {
      const allImportedOrExisting = [
        ...importedContacts,
        ...duplicatedContacts,
      ];

      for (const contact of allImportedOrExisting) {
        await this.prisma.listContact.upsert({
          where: {
            listId_contactId: {
              listId: targetListId,
              contactId: contact.id,
            },
          },
          update: {},
          create: {
            listId: targetListId,
            contactId: contact.id,
          },
        });
      }
    }

    return {
      summary: {
        totalRows: parsedRows.length,
        importedCount: importedContacts.length,
        duplicatedCount: duplicatedContacts.length,
        invalidCount: invalidRows.length,
        listId: targetListId,
      },
      importedContacts,
      duplicatedContacts,
      invalidRows,
    };
  }

  private async upsertContactFromCsvRow(row: ParsedContactCsvRow) {
    const normalizedPhone = this.normalizePhone(row.phone);

    const existingContact = await this.prisma.contact.findUnique({
      where: { normalizedPhone },
    });

    if (existingContact) {
      return {
        created: false,
        contact: existingContact,
      };
    }

    const createdContact = await this.prisma.contact.create({
      data: {
        name: row.name,
        phone: row.phone,
        normalizedPhone,
      },
    });

    return {
      created: true,
      contact: createdContact,
    };
  }
}