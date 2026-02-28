export type SendTextResult =
    | { ok: true; providerMessageId: string }
    | { ok: false; error: string };

export interface WhatsappProvider {
    sendText(phone: string, message: string): Promise<SendTextResult>;
}