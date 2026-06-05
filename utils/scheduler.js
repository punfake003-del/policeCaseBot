'use strict';

const cron = require('node-cron');

// ===== CONFIG =====
// 🔧 แก้ไข URL ของ Google Apps Script Web App ตรงนี้
const WEB_APP_URL = process.env.CRON_API_URL || 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';

// ===== CRON EXPRESSION =====
// ┌──────────── minute   (0-59)
// │  ┌─────────── hour     (0-23)
// │  │  ┌────────── day of month (1-31)
// │  │  │  ┌───────── month     (1-12)
// │  │  │  │  ┌──────── day of week (0-7, 0=Sun)
// │  │  │  │  │
// '0  8  *  *  *'  =>  ทุกวัน เวลา 08:00 น.
const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '0 8 * * *';
const TIMEZONE = 'Asia/Bangkok';

// ===== API CALLER =====
async function callScheduledAPI() {
  const now = new Date().toLocaleString('th-TH', { timeZone: TIMEZONE });
  console.log(`\n🕗 [CRON] กำลังเรียก API... (${now})`);
  console.log(`📡 URL: ${WEB_APP_URL}`);

  // 🔧 Payload ที่ส่งไป — action ต้องตรงกับที่ Server รับ
  const payload = {
    action: 'allCheckout',

  };

  try {
    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} — ${response.statusText}`);
    }

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text; // ถ้า response ไม่ใช่ JSON ให้ใช้ text ธรรมดา
    }

    console.log(`✅ [CRON] สำเร็จ — Status: ${response.status}`);
    console.log('📦 Response:', typeof data === 'object' ? JSON.stringify(data, null, 2) : data);

    return data;
  } catch (error) {
    console.error('❌ [CRON] เกิดข้อผิดพลาด:', error.message);
  }
}

// ===== REGISTER CRON JOB =====
function startScheduler() {
  // ตรวจสอบว่า cron expression ถูกต้องก่อน
  if (!cron.validate(CRON_SCHEDULE)) {
    console.error(`❌ [CRON] Cron expression ไม่ถูกต้อง: "${CRON_SCHEDULE}"`);
    return;
  }

  console.log(`✅ [CRON] ลงทะเบียน Scheduler สำเร็จ`);
  console.log(`⏰ Schedule: "${CRON_SCHEDULE}" (${TIMEZONE})`);
  console.log(`📡 Target URL: ${WEB_APP_URL}`);

  cron.schedule(
    CRON_SCHEDULE,
    async () => {
      await callScheduledAPI();
    },
    {
      timezone: TIMEZONE,
    }
  );
}

module.exports = { startScheduler, callScheduledAPI };
