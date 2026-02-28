import { Inject, Injectable } from '@nestjs/common';
import { QueueItemStatus, SendQueue } from '@prisma/client';
import { PrismaService } from '../../common/database/prisma.service';
import { WHATSAPP_PROVIDER } from '../providers/providers.module';
import type { WhatsappProvider } from '../providers/whatsapp-provider.interface';

type SendQueueWithContact = SendQueue & {
    contact: { id: string; phone: string; normalizedPhone: string };
};

@Injectable()
export class DispatchService {
    constructor(
        private readonly prisma: PrismaService,
        @Inject(WHATSAPP_PROVIDER) private readonly provider: WhatsappProvider,
    ) { }

    async sendQueueItem(item: SendQueueWithContact): Promise<{ providerMessageId: string }> {
        const phone = item.contact.normalizedPhone?.trim() || item.contact.phone?.trim();

        try {
            const result = await this.provider.sendText(phone, item.message);

            if (!result.ok) {
                await this.prisma.sendLog.create({
                    data: {
                        sendQueueId: item.id,
                        contactId: item.contactId,
                        provider: item.provider,
                        status: QueueItemStatus.FAILED,
                        phone,
                        message: item.message,
                        providerMessageId: null,
                        error: result.error,
                    },
                });

                throw new Error(result.error);
            }

            await this.prisma.sendLog.create({
                data: {
                    sendQueueId: item.id,
                    contactId: item.contactId,
                    provider: item.provider,
                    status: QueueItemStatus.SENT,
                    phone,
                    message: item.message,
                    providerMessageId: result.providerMessageId,
                    error: null,
                },
            });

            return { providerMessageId: result.providerMessageId };
        } catch (err) {
            const message =
                err instanceof Error ? err.message : typeof err === 'string' ? err : 'Unknown error';

            await this.prisma.sendLog.create({
                data: {
                    sendQueueId: item.id,
                    contactId: item.contactId,
                    provider: item.provider,
                    status: QueueItemStatus.FAILED,
                    phone,
                    message: item.message,
                    providerMessageId: null,
                    error: message,
                },
            });

            throw err;
        }
    }
}