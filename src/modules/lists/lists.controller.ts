import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
    Query,
} from '@nestjs/common';
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { AddContactsToListDto } from './dto/add-contacts-to-list.dto';
import { GetListContactsDto } from './dto/get-list-contacts.dto';

@Controller('lists')
export class ListsController {
    constructor(private readonly listsService: ListsService) { }

    @Post()
    create(@Body() dto: CreateListDto) {
        return this.listsService.create(dto);
    }

    @Get()
    findAll() {
        return this.listsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', new ParseUUIDPipe()) id: string) {
        return this.listsService.findOne(id);
    }

    @Post(':id/contacts')
    addContacts(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() dto: AddContactsToListDto,
    ) {
        return this.listsService.addContacts(id, dto);
    }

    @Get(':id/contacts')
    getContacts(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Query() query: GetListContactsDto,
    ) {
        return this.listsService.getContacts(id, query);
    }
}