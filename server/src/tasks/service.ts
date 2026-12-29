import {
    Injectable,
    NotFoundException,
    InternalServerErrorException,
    HttpException
} from '@nestjs/common';

import { TaskRepository } from './repository';

import {
    completionDate,
    validate,
    Input
} from './model';

@Injectable()
export class TaskService {
    constructor(
        private readonly repo: TaskRepository
    ) {}

    private safe<T>(
        operation: string,
        fn: () => T
    ): T {
        try {
            if (process.env.DEMO_FAILURE === '1') {
                throw new Error('demo');
            }

            return fn();

        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }

            throw new InternalServerErrorException(
                'Не удалось ' + operation + ' задачу.'
            );
        }
    }

    list() {
        return this.safe('загрузить', () => {
            return this.repo.list();
        });
    }

    get(id: number) {
        return this.safe('найти', () => {
            const task = this.repo.get(id);

            if (!task) {
                throw new NotFoundException(
                    'Задача не найдена.'
                );
            }

            return task;
        });
    }

    create(body: unknown) {
        const data = validate(body) as Input;

        return this.safe('создать', () => {
            return this.repo.insert(
                data,
                completionDate(undefined, data.status)
            );
        });
    }

    change(
        id: number,
        body: unknown,
        partial = true
    ) {
        const patch = validate(body, partial);

        return this.safe('обновить', () => {
            const previous = this.get(id);

            const data: Input = {
                title: previous.title,
                description: previous.description,
                status: previous.status,
                priority: previous.priority,
                ...patch
            };

            return this.repo.update(
                id,
                data,
                completionDate(previous, data.status)
            );
        });
    }

    complete(id: number) {
        return this.change(id, {
            status: 'done'
        });
    }

    remove(id: number) {
        return this.safe('удалить', () => {
            this.get(id);
            this.repo.remove(id);
        });
    }
}
