import {
  EVENT_LOGO_URL,
  HERO_BG_IMAGE_URL,
  SPONSOR_BSJ_URL,
  SPONSOR_KREATIVORA_URL,
  SPONSOR_WILDZIBRIL_URL,
} from '../data/cities';
import { CityLocation, DailyQuoteEntry, DayPrayerTimes } from '../types';
import { formatIndonesianDate, formatTimeInZone } from './prayerTimes';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
    currY += lineHeight;
  }
  return currY;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawContainedLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  alignX: 'left' | 'center' | 'right' = 'center'
): void {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) return;

  const scale = Math.min(boxW / naturalW, boxH / naturalH);
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;

  let drawX = boxX + (boxW - drawW) / 2;
  if (alignX === 'left') drawX = boxX;
  if (alignX === 'right') drawX = boxX + (boxW - drawW);
  const drawY = boxY + (boxH - drawH) / 2;

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

export async function downloadRamadanSharePoster(params: {
  city: CityLocation;
  now: Date;
  todayTimes: DayPrayerTimes;
  quote: DailyQuoteEntry;
  ramadanLabel: string;
  eventVenue: string;
}): Promise<boolean> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const [heroBg, eventLogo, kreativoraLogo, wildzibrilLogo, bsjLogo] =
    await Promise.all([
      loadCanvasImage(HERO_BG_IMAGE_URL),
      loadCanvasImage(EVENT_LOGO_URL),
      loadCanvasImage(SPONSOR_KREATIVORA_URL),
      loadCanvasImage(SPONSOR_WILDZIBRIL_URL),
      loadCanvasImage(SPONSOR_BSJ_URL),
    ]);

  // Deep emerald fallback + Kampung Ramadhan illustration backdrop
  ctx.fillStyle = '#042F24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (heroBg) {
    const imgW = heroBg.naturalWidth || heroBg.width;
    const imgH = heroBg.naturalHeight || heroBg.height;
    if (imgW && imgH) {
      const scale = Math.max(canvas.width / imgW, canvas.height / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const drawX = (canvas.width - drawW) / 2;
      const drawY = (canvas.height - drawH) / 2;
      ctx.drawImage(heroBg, drawX, drawY, drawW, drawH);
    }
  }

  // Translucent emerald-twilight scrim for high-contrast typography legibility
  const scrim = ctx.createLinearGradient(0, 0, 0, canvas.height);
  scrim.addColorStop(0, 'rgba(2, 44, 34, 0.84)');
  scrim.addColorStop(0.45, 'rgba(6, 78, 59, 0.68)');
  scrim.addColorStop(1, 'rgba(2, 44, 34, 0.86)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle decorative border frame
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 44, 44, canvas.width - 88, canvas.height - 88, 24);
  ctx.stroke();

  // Header text (left) + real Event Logo (right)
  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('KAMPUNG RAMADHAN JAYAPURA 2027', 92, 122);

  const cityTitle = `Jadwal Sholat · ${params.city.name}`;
  ctx.fillStyle = '#FFFFFF';
  let titleSize = 48;
  ctx.font = `bold ${titleSize}px sans-serif`;
  while (ctx.measureText(cityTitle).width > 580 && titleSize > 32) {
    titleSize -= 2;
    ctx.font = `bold ${titleSize}px sans-serif`;
  }
  ctx.fillText(cityTitle, 92, 184);

  ctx.fillStyle = '#D1FAE5';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    `${formatIndonesianDate(params.now, params.city.timeZone)} · ${params.ramadanLabel}`,
    92,
    232
  );

  if (eventLogo) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    drawContainedLogo(ctx, eventLogo, 700, 76, 288, 178, 'right');
    ctx.restore();
  }

  // Schedule Grid Panel
  drawRoundedRect(ctx, 92, 286, canvas.width - 184, 448, 20);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const slots = [
    ['Alarm Sahur', formatTimeInZone(params.todayTimes.sahurAlarm, params.city.timeZone)],
    ['Imsak', formatTimeInZone(params.todayTimes.imsak, params.city.timeZone)],
    ['Subuh', formatTimeInZone(params.todayTimes.subuh, params.city.timeZone)],
    ['Dzuhur', formatTimeInZone(params.todayTimes.dzuhur, params.city.timeZone)],
    ['Ashar', formatTimeInZone(params.todayTimes.ashar, params.city.timeZone)],
    ['Maghrib / Berbuka', formatTimeInZone(params.todayTimes.maghrib, params.city.timeZone)],
    ['Isya', formatTimeInZone(params.todayTimes.isya, params.city.timeZone)],
  ];

  slots.forEach(([label, val], idx) => {
    const rowY = 342 + idx * 60;
    if (idx > 0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(128, rowY - 40);
      ctx.lineTo(canvas.width - 128, rowY - 40);
      ctx.stroke();
    }

    ctx.fillStyle = label.includes('Maghrib') ? '#FCD34D' : '#ECFDF5';
    ctx.font = label.includes('Maghrib') ? 'bold 31px sans-serif' : '29px sans-serif';
    ctx.fillText(label, 132, rowY);

    ctx.textAlign = 'right';
    ctx.font = 'bold 33px monospace';
    ctx.fillText(`${val} ${params.city.tzLabel}`, canvas.width - 132, rowY);
    ctx.textAlign = 'left';
  });

  // Daily Quote Panel
  drawRoundedRect(ctx, 92, 762, canvas.width - 184, 282, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText(`KUTIPAN HARI KE-${params.quote.day}`, 132, 816);

  ctx.fillStyle = '#0F172A';
  ctx.font = '32px sans-serif';
  const nextY = wrapCanvasText(
    ctx,
    `“${params.quote.isi}”`,
    132,
    872,
    canvas.width - 264,
    44
  );

  ctx.fillStyle = '#475569';
  ctx.font = '23px sans-serif';
  ctx.fillText(`Sumber: ${params.quote.sumber}`, 132, Math.max(nextY + 10, 1006));

  // Footer venue + Sponsor Utama logo bar
  ctx.fillStyle = '#D1FAE5';
  ctx.font = '24px sans-serif';
  ctx.fillText(`Lokasi Event: ${params.eventVenue}`, 92, 1094);

  drawRoundedRect(ctx, 92, 1120, canvas.width - 184, 144, 18);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('SPONSOR UTAMA', 124, 1180);

  ctx.fillStyle = '#D1FAE5';
  ctx.font = '19px sans-serif';
  ctx.fillText('Didukung resmi oleh:', 124, 1214);

  if (kreativoraLogo) {
    drawContainedLogo(ctx, kreativoraLogo, 345, 1144, 210, 96, 'center');
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('KREATIVORA', 355, 1198);
  }

  if (wildzibrilLogo) {
    drawContainedLogo(ctx, wildzibrilLogo, 575, 1148, 215, 88, 'center');
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('WILDZIBRIL', 590, 1198);
  }

  if (bsjLogo) {
    drawContainedLogo(ctx, bsjLogo, 810, 1134, 150, 116, 'center');
  } else {
    ctx.fillStyle = '#FCD34D';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('BSJ JAYAPURA', 815, 1198);
  }

  const link = document.createElement('a');
  link.download = `jadwal-ramadan-${params.todayTimes.dateKey}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}

export function buildWhatsappScheduleShareUrl(params: {
  city: CityLocation;
  now: Date;
  todayTimes: DayPrayerTimes;
  quote: DailyQuoteEntry;
  eventVenue: string;
}): string {
  const t = params.todayTimes;
  const tz = params.city.tzLabel;
  const text = [
    `*Jadwal Imsakiyah & Pengingat Ramadan*`,
    `${params.city.name} · ${formatIndonesianDate(params.now, params.city.timeZone)}`,
    ``,
    `• Imsak: ${formatTimeInZone(t.imsak, params.city.timeZone)} ${tz}`,
    `• Subuh: ${formatTimeInZone(t.subuh, params.city.timeZone)} ${tz}`,
    `• Dzuhur: ${formatTimeInZone(t.dzuhur, params.city.timeZone)} ${tz}`,
    `• Ashar: ${formatTimeInZone(t.ashar, params.city.timeZone)} ${tz}`,
    `• *Maghrib / Berbuka: ${formatTimeInZone(t.maghrib, params.city.timeZone)} ${tz}*`,
    `• Isya: ${formatTimeInZone(t.isya, params.city.timeZone)} ${tz}`,
    ``,
    `_"${params.quote.isi}"_ (${params.quote.sumber})`,
    ``,
    `Kunjungi Kampung Ramadhan Jayapura 2027 di ${params.eventVenue} (Didukung Kreativora, Wildzibril & Bikers Subuhan Jayapura).`,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
