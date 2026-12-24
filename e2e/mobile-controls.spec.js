import {test,expect} from '@playwright/test';
test('mobile settings, library access and volume drag sends one command',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'创建家庭房间'}).click();await expect(page.locator('.room-settings-shortcut')).toBeVisible();
 const id=new URL(page.url()).searchParams.get('room');const credential=await page.evaluate(id=>localStorage.getItem('jukebox-'+id),id);const r=await page.request.get('/api/rooms/'+id,{headers:{Authorization:'Bearer '+credential}});const state=await r.json();
 await page.locator('.room-settings-shortcut').click();await expect(page.getByRole('link',{name:'打开 iPad 播放屏'})).toHaveAttribute('href','/player.html?room='+id);
 await page.locator('.mobile-nav').getByRole('button',{name:'♫ 点歌'}).click();await page.locator('.library-shortcuts').getByRole('button',{name:'家庭收藏'}).click();await expect(page.getByRole('heading',{name:'属于我们的唱片架'})).toBeVisible();
 await page.locator('.mobile-nav').getByRole('button',{name:'◉ 遥控'}).click();let controls=0;
 await page.route('**/api/rooms/'+id+'/action',async route=>{if(route.request().postDataJSON().type==='control')controls++;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(state)});});
 const volume=page.getByLabel('音量');await volume.scrollIntoViewIfNeeded();const box=await volume.boundingBox();await page.mouse.move(box.x+box.width*.7,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width*.2,box.y+box.height/2,{steps:20});expect(controls).toBe(0);await page.mouse.up();await expect.poll(()=>controls).toBe(1);
 await page.locator('.room-settings-shortcut').click();await page.route('**/api/rooms/'+id+'/action',route=>route.fulfill({status:503,contentType:'application/json',body:'{"error":"测试关闭失败"}'}));page.on('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'关闭房间',exact:true}).click();await expect(page.getByRole('alert')).toContainText('测试关闭失败');expect(new URL(page.url()).searchParams.get('room')).toBe(id);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
