import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { ListContact } from '@prisma/client';
import { CreateListDto } from './dto/create-list.dto';
import { AddContactsToListDto } from './dto/add-contacts-to-list.dto';
import { GetListContactsDto } from './dto/get-list-contacts.dto';

@Injectable()
export class ListsService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateListDto) {
        return this.prisma.contactList.create({
            data: {
                name: dto.name,
                description: dto.description,
            },
        });
    }

    async findAll() {
        return this.prisma.contactList.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: {
                        contacts: true,
                    },
                },
            },
        });
    }

    async findOne(id: string) {
        const list = await this.prisma.contactList.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        contacts: true,
                    },
                },
            },
        });

        if (!list) {
            throw new NotFoundException('Lista não encontrada.');
        }

        return list;
    }

    async addContacts(listId: string, dto: AddContactsToListDto) {
        const list = await this.prisma.contactList.findUnique({
            where: { id: listId },
        });

        if (!list) {
            throw new NotFoundException('Lista não encontrada.');
        }

        const contacts = await this.prisma.contact.findMany({
            where: {
                id: {
                    in: dto.contactIds,
                },
            },
            select: { id: true },
        });

        const foundContactIds = contacts.map((contact) => contact.id);
        const missingContactIds = dto.contactIds.filter(
            (id) => !foundContactIds.includes(id),
        );

        if (missingContactIds.length > 0) {
            throw new BadRequestException({
                message: 'Alguns contatos não foram encontrados.',
                missingContactIds,
            });
        }

        const results: ListContact[] = [];

        for (const contactId of dto.contactIds) {
            const relation = await this.prisma.listContact.upsert({
                where: {
                    listId_contactId: {
                        listId,
                        contactId,
                    },
                },
                update: {},
                create: {
                    listId,
                    contactId,
                },
            });

            results.push(relation);
        }

        return {
            message: 'Contatos adicionados à lista com sucesso.',
            addedCount: results.length,
        };
    }

    async getContacts(listId: string, query: GetListContactsDto) {
        const { contactIds } = query;

        const whereContacts: any = {};
        if (contactIds && contactIds.length > 0) {
            whereContacts.contactId = { in: contactIds };
        }

        const list = await this.prisma.contactList.findUnique({
            where: { id: listId },
            include: {
                contacts: {
                    where: whereContacts,
                    include: {
                        contact: true,
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });

        if (!list) {
            throw new NotFoundException('Lista não encontrada.');
        }

        return {
            id: list.id,
            name: list.name,
            description: list.description,
            contactsCount: list.contacts.length,
            contacts: list.contacts.map((item) => item.contact),
        };
    }
}