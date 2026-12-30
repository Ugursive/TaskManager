import {
    filterTasks,
    isTask,
    validateInput,
    Task
} from './model';

const task: Task = {
    id: 1,
    title: 'Отчёт',
    description: 'РГР',
    status: 'done',
    priority: 2,
    completedAt: '2026-12-29T10:00:00Z'
};

describe('Tasks: filtering and validation', () => {

    test('completion appears in done filter', () => {
        expect(
            filterTasks([task], 'отч', 'done')
        ).toEqual([task]);

        expect(
            filterTasks([task], '', 'todo')
        ).toEqual([]);
    });

    test('empty list and invalid title', () => {
        expect(
            filterTasks([], '', 'all')
        ).toEqual([]);

        expect(
            validateInput({
                ...task,
                title: ' '
            })
        ).not.toBeNull();
    });

    test('valid and invalid priority', () => {
        expect(
            validateInput(task)
        ).toBeNull();

        expect(
            validateInput({
                ...task,
                priority: NaN
            })
        ).not.toBeNull();
    });

    test('API format checked', () => {
        expect(
            isTask(task)
        ).toBe(true);

        expect(
            isTask({ id: 1 })
        ).toBe(false);
    });

});
