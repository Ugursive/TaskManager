import { test, expect } from '@playwright/test';

test(
    'погода: нужен только город, ключ не вводится',
    async ({ page }) => {
        await page.route('**/api/weather?*', async route => {
            const url = new URL(route.request().url());

            expect(url.searchParams.get('city'))
                .toBe('Новосибирск');

            expect(url.searchParams.has('appid'))
                .toBe(false);

            await route.fulfill({
                json: {
                    current: {
                        name: 'Новосибирск',

                        main: {
                            temp: -15,
                            feels_like: -20,
                            humidity: 85,
                            pressure: 1010
                        },

                        wind: {
                            speed: 3
                        },

                        weather: [
                            {
                                description: 'снег'
                            }
                        ]
                    },

                    forecast: {
                        list: [
                            {
                                dt_txt: '2026-12-29 12:00:00',

                                main: {
                                    temp: -14
                                },

                                weather: [
                                    {
                                        description: 'облачно'
                                    }
                                ]
                            }
                        ]
                    }
                }
            });
        });

        await page.goto('/weather');

        await expect(page.getByLabel('API-ключ'))
            .toHaveCount(0);

        await page.getByLabel('Город')
            .fill('Новосибирск');

        await page.getByRole('button', {
            name: 'Получить погоду'
        }).click();

        await expect(page.getByRole('heading', {
            name: 'Новосибирск: -15 °C'
        })).toBeVisible();

        await expect(page.getByText('облачно'))
            .toBeVisible();
    }
);

test(
    'профиль содержит фото и данные студента на обеих страницах',
    async ({ page }) => {
        await page.goto('/about');

        await expect(page.getByRole('heading', {
            name: 'Уляхин Михаил Дмитриевич'
        })).toBeVisible();

        await expect(page.getByText('Группа ИВ-523'))
            .toBeVisible();

        await expect(page.getByText('Возраст: 20 лет'))
            .toBeVisible();

        const image = page.getByRole('img', {
            name: 'Фото Михаила Уляхина'
        });

        await expect(image).toBeVisible();

        await expect.poll(() =>
            image.evaluate(
                img => (img as HTMLImageElement).naturalWidth
            )
        ).toBeGreaterThan(0);

        await page.getByRole('link', {
            name: 'Лабораторные 1–2: HTML и TODO без API'
        }).click();

        await expect(
            page.getByText('Группа ИВ-523. Возраст: 20 лет')
        ).toBeVisible();

        await expect.poll(() =>
            page.getByRole('img', {
                name: 'Фото Михаила Уляхина'
            }).evaluate(
                img => (img as HTMLImageElement).naturalWidth
            )
        ).toBeGreaterThan(0);
    }
);
