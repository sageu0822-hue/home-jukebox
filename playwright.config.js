import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./e2e',use:{baseURL:'http://localhost:4173',channel:'chrome',launchOptions:{args:['--no-sandbox']}},webServer:{command:'npm run dev',url:'http://localhost:4173',reuseExistingServer:true},workers:1});
