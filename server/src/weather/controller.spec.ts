import { WeatherController } from './controller';

import {
    BadRequestException,
    NotFoundException,
    ServiceUnavailableException
} from '@nestjs/common';

describe('WeatherController', () => {
    const controller = new WeatherController();

    const original = process.env.OPENWEATHER_API_KEY;

    beforeEach(() => {
        process.env.OPENWEATHER_API_KEY = 'test-key';
    });

    afterEach(() => {
        jest.restoreAllMocks();

        if (original === undefined) {
            delete process.env.OPENWEATHER_API_KEY;
        } else {
            process.env.OPENWEATHER_API_KEY = original;
        }
    });

    it('fetches current and forecast server-side using the configured key',
        async () => {
            const mock = jest
                .spyOn(global, 'fetch')
                .mockResolvedValueOnce(
                    new Response(
                        JSON.stringify({
                            name: 'Новосибирск'
                        })
                    )
                )
                .mockResolvedValueOnce(
                    new Response(
                        JSON.stringify({
                            list: []
                        })
                    )
                );

            expect(
                await controller.getWeather('Новосибирск')
            ).toEqual({
                current: {
                    name: 'Новосибирск'
                },
                forecast: {
                    list: []
                }
            });

            expect(mock).toHaveBeenCalledTimes(2);

            for (const [request] of mock.mock.calls) {
                const url = new URL(String(request));

                expect(url.searchParams.get('q'))
                    .toBe('Новосибирск');

                expect(url.searchParams.get('appid'))
                    .toBe('test-key');
            }
        }
    );

    it('rejects blank city', async () => {
        await expect(controller.getWeather(' '))
            .rejects.toBeInstanceOf(BadRequestException);
    });

    it('handles unknown city', async () => {
        jest.spyOn(global, 'fetch')
            .mockImplementation(async () =>
                new Response(null, {
                    status: 404
                })
            );

        await expect(controller.getWeather('Missing'))
            .rejects.toBeInstanceOf(NotFoundException);
    });

    it('handles inactive key without revealing it', async () => {
        jest.spyOn(global, 'fetch')
            .mockImplementation(async () =>
                new Response(null, {
                    status: 401
                })
            );

        await expect(controller.getWeather('Москва'))
            .rejects.toBeInstanceOf(ServiceUnavailableException);
    });
});
