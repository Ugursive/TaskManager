import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { Button, Panel } from '@/shared/ui';
import { errorMessage, http } from '@/shared/http';
import { useDebounce } from '@/shared/useDebounce';

type Weather = {
    name: string;
    main: {
        temp: number;
        feels_like: number;
        humidity: number;
        pressure: number;
    };
    wind: {
        speed: number;
    };
    weather: {
        description: string;
    }[];
};

type Forecast = {
    list: {
        dt_txt: string;
        main: {
            temp: number;
        };
        weather: {
            description: string;
        }[];
    }[];
};

function object(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function main(value: unknown): value is Weather['main'] {
    return (
        object(value) &&
        ['temp', 'feels_like', 'humidity', 'pressure']
            .every(key => typeof value[key] === 'number')
    );
}

function descriptions(
    value: unknown
): value is Weather['weather'] {
    return (
        Array.isArray(value) &&
        value.every(item =>
            object(item) &&
            typeof item.description === 'string'
        )
    );
}

async function load(city: string) {
    const { data } = await http.get<unknown>('/weather', {
        params: { city }
    });

    if (!object(data)) {
        throw new Error('Неверные данные погоды.');
    }

    const w = data.current;
    const f = data.forecast;

    if (
        !object(w) ||
        typeof w.name !== 'string' ||
        !main(w.main) ||
        !object(w.wind) ||
        typeof w.wind.speed !== 'number' ||
        !descriptions(w.weather)
    ) {
        throw new Error('Неверные данные погоды.');
    }

    const current: Weather = {
        name: w.name,
        main: w.main,
        wind: {
            speed: w.wind.speed
        },
        weather: w.weather
    };

    if (!object(f) || !Array.isArray(f.list)) {
        throw new Error('Неверный прогноз.');
    }

    const days: Forecast['list'] = [];

    for (const entry of f.list) {
        if (
            object(entry) &&
            typeof entry.dt_txt === 'string' &&
            object(entry.main) &&
            typeof entry.main.temp === 'number' &&
            descriptions(entry.weather)
        ) {
            days.push({
                dt_txt: entry.dt_txt,
                main: {
                    temp: entry.main.temp
                },
                weather: entry.weather
            });
        }
    }

    return {
        current,
        days: days
            .filter(day => day.dt_txt.includes('12:00:00'))
            .slice(0, 5)
    };
}

function readHistory(): string[] {
    try {
        const value: unknown = JSON.parse(
            localStorage.getItem('weather-history') || '[]'
        );

        return Array.isArray(value)
            ? value.filter(
                (item): item is string =>
                    typeof item === 'string'
            )
            : [];
    } catch {
        return [];
    }
}

export function WeatherPage() {
    const [input, setInput] = useState('');
    const [city, setCity] = useState('');
    const [history, setHistory] = useState(readHistory);
    const [stale, setStale] = useState(false);

    const query = useQuery({
        queryKey: ['weather', city],
        queryFn: () => load(city),
        enabled: !!city,
        staleTime: 300000,
        retry: false
    });

    useEffect(() => {
        if (!query.data) {
            return;
        }

        const name = query.data.current.name;

        setHistory(old => {
            const next = [
                name,
                ...old.filter(item => item !== name)
            ].slice(0, 5);

            try {
                localStorage.setItem(
                    'weather-history',
                    JSON.stringify(next)
                );
            } catch {}

            return next;
        });

        setStale(false);

        const timer = setTimeout(
            () => setStale(true),
            Math.max(
                0,
                300000 - (Date.now() - query.dataUpdatedAt)
            )
        );

        return () => clearTimeout(timer);

    }, [query.data, query.dataUpdatedAt]);

    const weather = query.data?.current;

    const historySearch = useDebounce(
        input.trim().toLowerCase()
    );

    return (
        <>
            <h1>Погода</h1>

            <Panel>
                <p>
                    Текущая погода и прогноз на пять дней.
                    Укажите город.
                </p>

                <form
                    className="taskform"
                    onSubmit={e => {
                        e.preventDefault();

                        const next = input.trim();

                        if (next === city && next) {
                            void query.refetch();
                        } else {
                            setCity(next);
                        }
                    }}
                >
                    <label>
                        Город

                        <input
                            placeholder="Например, Новосибирск"
                            value={input}
                            onChange={e =>
                                setInput(e.target.value)
                            }
                            required
                        />
                    </label>

                    <Button disabled={query.isFetching}>
                        Получить погоду
                    </Button>
                </form>

                <div className="tabs">
                    {history
                        .filter(city =>
                            !historySearch ||
                            city.toLowerCase().includes(historySearch)
                        )
                        .map(city => (
                            <Button
                                className="secondary"
                                key={city}
                                onClick={() => setInput(city)}
                            >
                                {city}
                            </Button>
                        ))}
                </div>

                {query.isFetching && (
                    <p>Загрузка…</p>
                )}

                {query.isError && (
                    <p role="alert">
                        {errorMessage(query.error)}
                    </p>
                )}

                {weather && (
                    <>
                        <h2>
                            {weather.name}: {weather.main.temp} °C
                        </h2>

                        <p>
                            {weather.weather[0]?.description};
                            ощущается {weather.main.feels_like} °C;
                            влажность {weather.main.humidity}%;
                            давление {weather.main.pressure} гПа;
                            ветер {weather.wind.speed} м/с.
                        </p>

                        <div className="forecast">
                            {query.data?.days.map(day => (
                                <div key={day.dt_txt}>
                                    {day.dt_txt.slice(0, 10)}

                                    <br />

                                    {day.main.temp} °C

                                    <br />

                                    {day.weather[0]?.description}
                                </div>
                            ))}
                        </div>

                        {stale && (
                            <p>
                                Прошло 5 минут,
                                погода могла измениться.
                            </p>
                        )}

                        <Button
                            disabled={query.isFetching}
                            onClick={() => void query.refetch()}
                        >
                            Обновить
                        </Button>
                    </>
                )}
            </Panel>
        </>
    );
}
