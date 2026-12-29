import { TaskService } from './service';
import { TaskRepository } from './repository';
import { Task } from './model';

import {
    BadRequestException,
    InternalServerErrorException,
    NotFoundException
} from '@nestjs/common';

describe('Task completion service', () => {
    let task: Task;

    let repo: {
        get: jest.Mock;
        update: jest.Mock;
    };

    let service: TaskService;

    beforeEach(() => {
        task = {
            id: 1,
            title: 'Report',
            description: '',
            priority: 2,
            status: 'todo',
            completedAt: null
        };

        repo = {
            get: jest.fn(() => task),

            update: jest.fn((id, input, completedAt) => ({
                id,
                ...input,
                completedAt
            }))
        };

        service = new TaskService(
            repo as unknown as TaskRepository
        );
    });

    test('completes and preserves fields', () => {
        const result = service.complete(1);

        expect(result).toMatchObject({
            title: 'Report',
            status: 'done',
            priority: 2
        });

        expect(result.completedAt).toMatch(/^\d{4}-/);
        expect(repo.update).toHaveBeenCalledTimes(1);
    });

    test('repeated completion retains timestamp', () => {
        task = {
            ...task,
            status: 'done',
            completedAt: '2026-01-01T00:00:00.000Z'
        };

        expect(service.complete(1).completedAt)
            .toBe(task.completedAt);
    });

    test('reopening clears completion timestamp', () => {
        task = {
            ...task,
            status: 'done',
            completedAt: '2026-01-01T00:00:00.000Z'
        };

        expect(
            service.change(1, { status: 'todo' }).completedAt
        ).toBeNull();
    });

    test('rejects invalid status', () => {
        expect(() =>
            service.change(1, { status: 'wrong' })
        ).toThrow(BadRequestException);

        expect(repo.update).not.toHaveBeenCalled();
    });

    test('missing task', () => {
        repo.get.mockReturnValue(undefined);

        expect(() => service.complete(1))
            .toThrow(NotFoundException);
    });

    test('database failure is hidden', () => {
        repo.update.mockImplementation(() => {
            throw Error('SQL secret');
        });

        expect(() => service.complete(1))
            .toThrow(InternalServerErrorException);
    });
});
