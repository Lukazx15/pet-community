import { test, expect } from '@playwright/test';

const APP_URL = 'http://127.0.0.1:5500'; // URL ของ Live Server

test('ผู้ใช้ควรสามารถลงทะเบียนสัตว์เลี้ยงและเห็นข้อมูลในหน้าหลัก', async ({ page }) => {
    // 1. เข้าหน้าเว็บ
    await page.goto(APP_URL);

    // 2. คลิกไปที่หน้าลงทะเบียนผ่าน Navbar
    await page.click('text=ลงทะเบียนสัตว์เลี้ยง');

    // 3. กรอกฟอร์ม
    await page.fill('#petName', 'น้องบอทเทส');
    await page.selectOption('#petType', 'สุนัข');
    await page.fill('#ownerName', 'Playwright Tester');
    await page.fill('#zone', 'โซนทดสอบ');
    await page.fill('#phone', '0991234567');

    // 4. กดบันทึก (และรอรับ Alert)
    page.once('dialog', dialog => {
        expect(dialog.message()).toContain('บันทึกข้อมูลเรียบร้อยแล้ว');
        dialog.dismiss();
    });
    await page.click('#submitBtn');

    // 5. ระบบควรสลับหน้ากลับมาหน้าหลักอัตโนมัติ
    await expect(page.locator('#dataView')).toBeVisible();

    // 6. ตรวจสอบว่ามีชื่อสัตว์เลี้ยงที่เพิ่งเพิ่มเข้าไปแสดงอยู่ในการ์ด
    const petCard = page.locator('.pet-card').first();
    await expect(petCard).toContainText('น้องบอทเทส');
});

test('ระบบค้นหาควรทำงานถูกต้อง', async ({ page }) => {
    await page.goto(APP_URL);
    await page.fill('#searchInput', 'ชื่อที่ไม่มีในระบบ');
    await expect(page.locator('#petList')).toContainText('ไม่พบข้อมูลสัตว์เลี้ยง');
});