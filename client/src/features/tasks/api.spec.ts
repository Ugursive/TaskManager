import { completeTask } from './api';
import { http } from '../../shared/http';

describe('Tasks: complete API', () => {
    afterEach(() => jest.restoreAllMocks());

    test('sends PATCH and validates response', async () => {
        const task = {
            id: 5,
            title: 'Отчёт',
            description: '',
            status: 'done',
            priority: 2,
            completedAt: '2026-12-29T10:00:00Z'
        };

        const patch = jest
            .spyOn(http, 'patch')
            .mockResolvedValue({
                data: task
            });

        await expect(completeTask(5))
            .resolves.toEqual(task);

        expect(patch)
            .toHaveBeenCalledWith('/tasks/5/complete');
    });

    test('propagates failure', async () => {
        jest.spyOn(http, 'patch')
            .mockRejectedValue(new Error('offline'));

        await expect(completeTask(5))
            .rejects.toThrow('offline');
    });

    test('rejects malformed response', async () => {
        jest.spyOn(http, 'patch')
            .mockResolvedValue({
                data: {
                    status: 'done'
                }
            });

        await expect(completeTask(5))
            .rejects.toThrow('Некорректная задача');
    });
});
