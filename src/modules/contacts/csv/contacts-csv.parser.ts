import { BadRequestException, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';

export interface ParsedContactCsvRow {
    name: string;
    phone: string;
}

@Injectable()
export class ContactsCsvParser {
    parse(fileBuffer: Buffer): ParsedContactCsvRow[] {
        const content = fileBuffer.toString('utf-8');

        const records = parse(content, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
        }) as Record<string, string>[];

        if (!records.length) {
            throw new BadRequestException('O arquivo CSV está vazio.');
        }

        const parsed = records.map((row, index) => {
            const name = row.nome?.trim() || row.name?.trim();
            const phone = row.telefone?.trim() || row.phone?.trim();

            if (!name || !phone) {
                throw new BadRequestException(
                    `Linha ${index + 2}: o CSV deve conter nome e telefone.`,
                );
            }

            return {
                name,
                phone,
            };
        });

        return parsed;
    }
}