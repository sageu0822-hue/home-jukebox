import {test,expect} from '@playwright/test';
test('create provides busy feedback, prevents duplicates, shows server errors',async({page})=>{
 let release;let calls=0;const wait=new Promise(r=>release=r);await page.route('**/api/rooms',async route=>{calls++;await wait;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'数据库连接失败，请检查配置'})});});
 await page.goto('/');await page.getByLabel('昵称').fill('测试');await page.getByRole('button',{name:'创建家庭房间'}).click();await expect(page.getByRole('button',{name:'正在连接，请稍候…'})).toBeDisabled();expect(calls).toBe(1);release();await expect(page.getByRole('alert')).toContainText('数据库连接失败');await expect(page.getByRole('button',{name:'创建家庭房间'})).toBeEnabled();
});
