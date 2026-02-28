import { Module } from '@nestjs/common';
import { ProviderType } from '@prisma/client';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MockWhatsappProvider } from './mock-whatsapp.provider';
import { WhatsappProvider } from './whatsapp-provider.interface';

export const WHATSAPP_PROVIDER = Symbol('WHATSAPP_PROVIDER');

@Module({
    imports: [ConfigModule],
    providers: [
        MockWhatsappProvider,
        {
            provide: WHATSAPP_PROVIDER,
            inject: [ConfigService, MockWhatsappProvider],
            useFactory: (config: ConfigService, mock: MockWhatsappProvider): WhatsappProvider => {
                // hoje só mock. Quando chegar WPPConnect, você troca aqui (sem mexer no resto).
                const provider = (config.get<string>('WHATSAPP_PROVIDER') ?? 'MOCK').toUpperCase();
                if (provider === ProviderType.MOCK) return mock;

                // fallback seguro enquanto não existe WPPConnectProvider
                return mock;
            },
        },
    ],
    exports: [WHATSAPP_PROVIDER],
})
export class ProvidersModule { }