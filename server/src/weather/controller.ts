import {
    BadGatewayException,
    BadRequestException,
    Controller,
    Get,
    NotFoundException,
    Query,
    ServiceUnavailableException,
    HttpException
} from '@nestjs/common';

@Controller('weather')
export class WeatherController {
    @Get()
    async getWeather(@Query('city') city: unknown) {
        if (
            typeof city !== 'string' ||
            !city.trim() ||
            city.trim().length > 100
        ) {
            throw new BadRequestException(
                'Укажите название города.'
            );
        }

        const key = process.env.OPENWEATHER_API_KEY;

        if (!key) {
            throw new ServiceUnavailableException(
                'Сервис погоды не настроен.'
            );
        }

        async function request(
            endpoint: 'weather' | 'forecast'
        ): Promise<unknown> {
            const url = new URL(
                'https://api.openweathermap.org/data/2.5/' +
                endpoint
            );

            url.search = new URLSearchParams({
                q: (city as string).trim(),
                appid: key!,
                units: 'metric',
                lang: 'ru'
            }).toString();

            try {
                const response = await fetch(url, {
                    signal: AbortSignal.timeout(8000)
                });

                if (response.status === 404) {
                    throw new NotFoundException(
                        'Город не найден.'
                    );
                }

                if (
                    response.status === 401 ||
                    response.status === 403
                ) {
                    throw new ServiceUnavailableException(
                        'Сервис погоды недоступен. ' +
                        'Проверьте активацию ключа OpenWeatherMap.'
                    );
                }

                if (response.status === 429) {
                    throw new ServiceUnavailableException(
                        'Лимит запросов исчерпан. Попробуйте позже.'
                    );
                }

                if (!response.ok) {
                    throw new BadGatewayException(
                        'Не удалось получить данные погоды.'
                    );
                }

                return await response.json() as unknown;

            } catch (error) {
                if (error instanceof HttpException) {
                    throw error;
                }

                throw new BadGatewayException(
                    'Нет связи с сервисом погоды. Попробуйте позже.'
                );
            }
        }

        const [current, forecast] = await Promise.all([
            request('weather'),
            request('forecast')
        ]);

        return {
            current,
            forecast
        };
    }
}
