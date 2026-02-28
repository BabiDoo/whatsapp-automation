import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CampaignStatus, ProviderType } from '@prisma/client';
import { PrismaService } from 'src/common/database/prisma.service';
import { QueueService } from '../queue/queue.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { StartCampaignDto } from './dto/start-campaign.dto';

@Injectable()
export class CampaignsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly queueService: QueueService,
    ) { }

    async create(dto: CreateCampaignDto) {
        if (dto.delayMaxSeconds < dto.delayMinSeconds) {
            throw new BadRequestException('delayMaxSeconds deve ser >= delayMinSeconds');
        }

        const list = await this.prisma.contactList.findFirst({
            where: { id: dto.listId, isActive: true },
        });
        if (!list) throw new BadRequestException('Lista inválida ou inativa');

        return this.prisma.campaign.create({
            data: {
                name: dto.name,
                description: dto.description ?? null,
                message: dto.message,
                delayMinSeconds: dto.delayMinSeconds,
                delayMaxSeconds: dto.delayMaxSeconds,
                listId: dto.listId,
                provider: dto.provider ?? ProviderType.MOCK,
                status: CampaignStatus.DRAFT,
            },
        });
    }

    async start(campaignId: string, dto: StartCampaignDto) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
        });
        if (!campaign) throw new NotFoundException('Campanha não encontrada');

        if (campaign.status === CampaignStatus.CANCELED || campaign.status === CampaignStatus.FINISHED) {
            throw new BadRequestException(`Campanha não pode iniciar no status ${campaign.status}`);
        }

        const listId = dto.listId ?? campaign.listId;

        const members = await this.prisma.listContact.findMany({
            where: {
                listId,
                contact: { isActive: true },
                list: { isActive: true },
            },
            include: { contact: true },
            orderBy: { createdAt: 'asc' },
        });

        if (members.length === 0) {
            throw new BadRequestException('A lista não possui contatos ativos');
        }

        await this.prisma.campaign.update({
            where: { id: campaignId },
            data: {
                status: CampaignStatus.RUNNING,
                startedAt: campaign.startedAt ?? new Date(),
            },
        });

        const now = new Date();
        let cursorTime = now;

        const queueItems = members.map((m) => {
            const delay = this.randomInt(campaign.delayMinSeconds, campaign.delayMaxSeconds);
            cursorTime = new Date(cursorTime.getTime() + delay * 1000);

            const rendered = this.renderTemplate(campaign.message, {
                nome: m.contact.name,
                name: m.contact.name,
                phone: m.contact.phone,
                normalizedPhone: m.contact.normalizedPhone,
            });

            return {
                contactId: m.contactId,
                campaignId: campaign.id,
                provider: campaign.provider ?? ProviderType.MOCK,
                message: rendered,
                scheduledAt: cursorTime,
            };
        });

        const enqueueResult = await this.queueService.enqueueCampaignMessagesBulk(queueItems);

        return {
            campaignId: campaign.id,
            listId,
            totalContacts: members.length,
            enqueued: enqueueResult.count,
            firstScheduledAt: queueItems[0]?.scheduledAt ?? null,
            lastScheduledAt: queueItems[queueItems.length - 1]?.scheduledAt ?? null,
        };
    }

    private randomInt(min: number, max: number) {
        const a = Math.ceil(min);
        const b = Math.floor(max);
        return Math.floor(Math.random() * (b - a + 1)) + a;
    }

    private renderTemplate(template: string, vars: Record<string, string>) {
        const aliases: Record<string, string> = {
            nome: vars.nome ?? vars.name,
            name: vars.name ?? vars.nome,
        };

        const merged = { ...vars, ...aliases };

        return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key) => {
            const normalizedKey = String(key).trim().toLowerCase();
            const value = merged[normalizedKey];
            return value ?? match;
        });
    }
}