import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests/e2e',workers:1,use:{baseURL:'http://127.0.0.1:5173',browserName:'chromium',launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}},webServer:{command:'npm run dev',url:'http://127.0.0.1:5173/api/tasks',timeout:120000,reuseExistingServer:false,env:{DB_FILE:':memory:'}}});
