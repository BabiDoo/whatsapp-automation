import { Injectable } from '@nestjs/common';
import { WhatsappProvider, SendTextResult } from './whatsapp-provider.interface';

@Injectable()
export class MockWhatsappProvider implements WhatsappProvider {
    async sendText(phone: string, message: string): Promise<SendTextResult> {
        await new Promise((r) => setTimeout(r, 50));

        const roll = Math.random();
        if (roll < 0.85) {
            return {
                ok: true,
                providerMessageId: `mock_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`,
            };
        }

        return {
            ok: false,
            error: `Mock failure sending to ${phone} (simulated)`,
        };
    }
}