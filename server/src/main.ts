import 'reflect-metadata';

import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { TaskController } from './tasks/controller';
import { TaskService } from './tasks/service';
import { TaskRepository } from './tasks/repository';
import { WeatherController } from './weather/controller';

@Module({
    controllers: [
        TaskController,
        WeatherController
    ],

    providers: [
        TaskService,
        TaskRepository
    ]
})
class AppModule {}

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix('api');

    app.enableShutdownHooks();

    await app.listen(
        Number(process.env.PORT || 3000),
        '127.0.0.1'
    );
}

void bootstrap();
