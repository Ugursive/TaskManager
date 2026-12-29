import { test, expect } from '@playwright/test';

test(
    'создание, завершение и сохранение результата',
    async ({ page, request }) => {
        const title = 'РГР ' + Date.now();

        await page.goto('/');

        await page.getByRole('button', {
            name: 'Новая задача'
        }).click();

        await page.getByLabel('Название').fill(title);

        await page.getByRole('button', {
            name: 'Сохранить'
        }).click();

        const card = page.locator('article').filter({
            hasText: title
        });

        await expect(card).toContainText('К выполнению');

        await card.getByRole('button', {
            name: 'Завершить'
        }).click();

        await expect(card).toContainText('Выполнено');
        await expect(card).toContainText('Завершено:');

        await page.reload();

        await expect(card).toContainText('Выполнено');

        const response = await request.get('/api/tasks');

        expect(response.ok()).toBeTruthy();

        const tasks = await response.json();

        expect(tasks).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    title,
                    status: 'done',
                    completedAt: expect.any(String)
                })
            ])
        );
    }
);

test(
    'ошибка завершения отображается без изменения статуса',
    async ({ page, request }) => {
        const title = 'Ошибка ' + Date.now();

        const response = await request.post('/api/tasks', {
            data: {
                title,
                description: '',
                status: 'todo',
                priority: 2
            }
        });

        expect(response.ok()).toBeTruthy();

        const task = await response.json();

        await page.route(
            '**/api/tasks/' + task.id + '/complete',
            route => route.fulfill({
                status: 500,
                contentType: 'application/json',
                body: JSON.stringify({
                    message: 'Не удалось обновить задачу.'
                })
            })
        );

        await page.goto('/');

        const card = page.locator('article').filter({
            hasText: title
        });

        await card.getByRole('button', {
            name: 'Завершить'
        }).click();

        await expect(page.getByRole('alert'))
            .toContainText('HTTP 500');

        await expect(card)
            .toContainText('К выполнению');
    }
);
