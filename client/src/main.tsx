import { createRoot } from 'react-dom/client';

import {
    BrowserRouter,
    NavLink,
    Route,
    Routes
} from 'react-router-dom';

import {
    QueryClient,
    QueryClientProvider
} from '@tanstack/react-query';

import {
    TasksPage,
    SummaryPage
} from '@/features/tasks/Tasks';

import { WeatherPage } from '@/features/weather/Weather';
import { Panel } from '@/shared/ui';

const query = new QueryClient();

function Profile() {
    return (
        <>
            <h1>О проекте</h1>

            <Panel>
                <div className="profile">
                    <img
                        src="/profile.webp"
                        alt="Фото Михаила Уляхина"
                        width="128"
                        height="128"
                    />

                    <div>
                        <h2>Уляхин Михаил Дмитриевич</h2>
                        <p>Группа ИВ-523</p>
                        <p>Возраст: 20 лет</p>
                    </div>
                </div>

                <h3>Интересы и учебные навыки</h3>

                <p>
                    Веб-разработка, создание REST API,
                    тестирование.
                </p>

                <p>
                    JavaScript, TypeScript, Java, HTML, CSS.
                </p>

                <a href="/labs/index.html">
                    Лабораторные 1–2: HTML и TODO без API
                </a>
            </Panel>
        </>
    );
}

function App() {
    return (
        <div className="shell">
            <aside>
                <NavLink className="brand" to="/">
                    ✓ Task Manager
                </NavLink>

                <nav>
                    <NavLink end to="/">
                        Задачи
                    </NavLink>

                    <NavLink to="/stats">
                        Статистика
                    </NavLink>

                    <NavLink to="/weather">
                        Погода
                    </NavLink>

                    <NavLink to="/about">
                        О проекте
                    </NavLink>
                </nav>
            </aside>

            <main>
                <Routes>
                    <Route
                        path="/"
                        element={<TasksPage />}
                    />

                    <Route
                        path="/stats"
                        element={<SummaryPage />}
                    />

                    <Route
                        path="/weather"
                        element={<WeatherPage />}
                    />

                    <Route
                        path="/about"
                        element={<Profile />}
                    />

                    <Route
                        path="*"
                        element={
                            <Panel>
                                <h1>Страница не найдена</h1>
                                <NavLink to="/">
                                    К задачам
                                </NavLink>
                            </Panel>
                        }
                    />
                </Routes>

                <footer>
                    ✓ Task Manager

                    <a
                        href="https://github.com/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        GitHub
                    </a>
                </footer>
            </main>
        </div>
    );
}

createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={query}>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </QueryClientProvider>
);
