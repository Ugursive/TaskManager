import {
    Controller,
    Get,
    Post,
    Put,
    Patch,
    Delete,
    Body,
    Param,
    ParseIntPipe,
    HttpCode
} from '@nestjs/common';

import { TaskService } from './service';

@Controller('tasks')
export class TaskController {
    constructor(
        private readonly tasks: TaskService
    ) {}

    @Get()
    list() {
        return this.tasks.list();
    }

    @Get(':id')
    get(@Param('id', ParseIntPipe) id: number) {
        return this.tasks.get(id);
    }

    @Post()
    create(@Body() body: unknown) {
        return this.tasks.create(body);
    }

    @Put(':id')
    replace(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: unknown
    ) {
        return this.tasks.change(id, body, false);
    }

    @Patch(':id')
    patch(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: unknown
    ) {
        return this.tasks.change(id, body);
    }

    @Patch(':id/complete')
    complete(@Param('id', ParseIntPipe) id: number) {
        return this.tasks.complete(id);
    }

    @Delete(':id')
    @HttpCode(204)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.tasks.remove(id);
    }
}
