import { GenderOption, ParticipantCategory } from '../types';
import { getDelegateAvatarPath } from './avatar';

export interface IdPassDownloadParams {
  passCode: string;
  name: string;
  institution: string;
  gender: GenderOption;
  dob: string;
  contactNumber: string;
  participantCategory: ParticipantCategory;
  events: string[];
  avatarSrc: string;
  qrCanvas: HTMLCanvasElement | null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function fitTextSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxSize: number,
  minSize: number,
  fontWeight: string,
  fontFamily: string
): number {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return size;
    }
    size -= 2;
  }
  return minSize;
}

export async function downloadPassAsPng(params: IdPassDownloadParams): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const base = import.meta.env.BASE_URL || '/';
  const resolvedAvatarSrc =
    params.avatarSrc || getDelegateAvatarPath(params.gender, params.name);
  const [avatarImg, logoImg] = await Promise.all([
    loadImage(resolvedAvatarSrc),
    loadImage(`${base}logo.png`),
  ]);

  const W = 1080;
  const PAD = 64;
  const INNER_W = W - PAD * 2;

  const eventRowH = 64;
  const eventGap = 16;
  const eventsStartY = 1110;
  const eventsBlockH =
    params.events.length > 0
      ? params.events.length * eventRowH + (params.events.length - 1) * eventGap
      : eventRowH;

  const qrStripH = 300;
  const footerH = 72;
  const minCardH = 1712; // Standard vertical CR80 ID proportion (1 : 1.585)
  const contentDrivenH = eventsStartY + eventsBlockH + 44 + qrStripH + footerH;
  const H = Math.max(minCardH, contentDrivenH);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not supported in this browser.');
  }

  const displayFont = "'Anybody', 'Space Grotesk', system-ui, sans-serif";
  const sansFont = "'Space Grotesk', system-ui, sans-serif";
  const monoFont = "'JetBrains Mono', monospace";

  // 1. Card Base Background
  ctx.fillStyle = '#111114';
  ctx.fillRect(0, 0, W, H);

  // 2. Top Dual Accent Strip
  ctx.fillStyle = '#721199';
  ctx.fillRect(0, 0, W / 2, 12);
  ctx.fillStyle = '#80ff2c';
  ctx.fillRect(W / 2, 0, W / 2, 12);

  // 3. Header Section
  const headerBottom = 216;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 12, W, headerBottom - 12);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(0, headerBottom, W, 2);

  // Lanyard Slot Cutout
  const slotW = 148;
  const slotH = 24;
  const slotX = (W - slotW) / 2;
  const slotY = 38;
  ctx.fillStyle = '#17171a';
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(slotX, slotY, slotW, slotH, 12);
  ctx.fill();
  ctx.stroke();

  // Brand Logo
  const logoX = PAD;
  const logoCenterY = 140;
  const maxLogoH = 82;
  const maxLogoW = 120;
  const logoScale = Math.min(
    maxLogoW / (logoImg.naturalWidth || maxLogoW),
    maxLogoH / (logoImg.naturalHeight || maxLogoH)
  );
  const drawW = (logoImg.naturalWidth || maxLogoW) * logoScale;
  const drawH = (logoImg.naturalHeight || maxLogoH) * logoScale;
  const drawY = logoCenterY - drawH / 2;
  ctx.drawImage(logoImg, logoX, drawY, drawW, drawH);

  // Brand Title & Subtitle
  const titleX = logoX + drawW + 22;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 40px ${displayFont}`;
  const yugaText = 'YUGA';
  const yugaW = ctx.measureText(yugaText).width;
  ctx.fillStyle = '#f4f4f5';
  ctx.fillText(yugaText, titleX, logoCenterY - 15);
  ctx.fillStyle = '#80ff2c';
  ctx.fillText("'26", titleX + yugaW, logoCenterY - 15);

  ctx.font = `600 20px ${monoFont}`;
  ctx.fillStyle = '#a78bfa';
  ctx.fillText('OFFICIAL EVENT PASS', titleX, logoCenterY + 19);

  // Date Pill
  const dateBoxW = 248;
  const dateBoxH = 58;
  const dateBoxX = W - PAD - dateBoxW;
  const dateBoxY = 111;
  ctx.fillStyle = '#721199';
  ctx.fillRect(dateBoxX, dateBoxY, dateBoxW, dateBoxH);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = `700 22px ${monoFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JAN 7-8, 2027', dateBoxX + dateBoxW / 2, dateBoxY + dateBoxH / 2 + 1);

  // 4. Center Avatar with Split Purple-to-Lime Frame
  const avatarBoxS = 328;
  const avatarBoxX = (W - avatarBoxS) / 2;
  const avatarBoxY = 268;
  const grad = ctx.createLinearGradient(avatarBoxX, avatarBoxY, avatarBoxX + avatarBoxS, avatarBoxY);
  grad.addColorStop(0, '#721199');
  grad.addColorStop(0.5, '#27272a');
  grad.addColorStop(1, '#80ff2c');
  ctx.fillStyle = grad;
  ctx.fillRect(avatarBoxX, avatarBoxY, avatarBoxS, avatarBoxS);

  const borderPad = 5;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(
    avatarBoxX + borderPad,
    avatarBoxY + borderPad,
    avatarBoxS - borderPad * 2,
    avatarBoxS - borderPad * 2
  );
  ctx.drawImage(
    avatarImg,
    avatarBoxX + borderPad,
    avatarBoxY + borderPad,
    avatarBoxS - borderPad * 2,
    avatarBoxS - borderPad * 2
  );

  // Category Pill
  const isStudent = params.participantCategory === 'student';
  const roleLabel = isStudent ? 'STUDENT DELEGATE' : 'FACULTY / GUEST';
  const roleW = 328;
  const roleH = 52;
  const roleX = (W - roleW) / 2;
  const roleY = 626;
  ctx.fillStyle = isStudent ? '#141a0d' : '#17142a';
  ctx.fillRect(roleX, roleY, roleW, roleH);
  ctx.strokeStyle = isStudent ? 'rgba(128, 255, 44, 0.55)' : 'rgba(167, 139, 250, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(roleX, roleY, roleW, roleH);

  ctx.fillStyle = isStudent ? '#80ff2c' : '#a78bfa';
  ctx.font = `700 21px ${monoFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(roleLabel, W / 2, roleY + roleH / 2 + 1);

  // Name & Institution
  const nameSize = fitTextSize(ctx, params.name, INNER_W, 54, 30, '800', displayFont);
  ctx.font = `800 ${nameSize}px ${displayFont}`;
  ctx.fillStyle = '#f4f4f5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(params.name, W / 2, 722, INNER_W);

  const instSize = fitTextSize(ctx, params.institution, INNER_W, 28, 20, '500', sansFont);
  ctx.font = `500 ${instSize}px ${sansFont}`;
  ctx.fillStyle = '#a1a1aa';
  ctx.fillText(params.institution, W / 2, 774, INNER_W);

  // 5. 2x2 Delegate Metadata Grid
  const gridY = 824;
  const gridH = 216;
  const halfW = INNER_W / 2;
  const halfH = gridH / 2;

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(PAD, gridY, INNER_W, gridH);
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(PAD, gridY, INNER_W, gridH);

  // Grid inner dividers
  ctx.beginPath();
  ctx.moveTo(PAD + halfW, gridY);
  ctx.lineTo(PAD + halfW, gridY + gridH);
  ctx.moveTo(PAD, gridY + halfH);
  ctx.lineTo(PAD + INNER_W, gridY + halfH);
  ctx.stroke();

  const drawCell = (
    col: number,
    row: number,
    label: string,
    value: string,
    valueColor = '#f4f4f5'
  ) => {
    const cx = PAD + col * halfW + 32;
    const cy = gridY + row * halfH;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `500 19px ${monoFont}`;
    ctx.fillStyle = '#a1a1aa';
    ctx.fillText(label, cx, cy + 34);

    ctx.font = `700 25px ${monoFont}`;
    ctx.fillStyle = valueColor;
    ctx.fillText(value, cx, cy + 72, halfW - 56);
  };

  drawCell(0, 0, 'PASS ID', params.passCode, '#80ff2c');
  drawCell(1, 0, 'GENDER', params.gender);
  drawCell(0, 1, 'DOB', params.dob);
  drawCell(1, 1, 'CONTACT', params.contactNumber);

  // 6. Event Access Section
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 21px ${monoFont}`;
  ctx.fillStyle = '#a78bfa';
  ctx.fillText(`EVENT ACCESS (${params.events.length})`, W / 2, 1080);

  params.events.forEach((eventTitle, idx) => {
    const rowY = eventsStartY + idx * (eventRowH + eventGap);
    ctx.fillStyle = '#141a0d';
    ctx.fillRect(PAD, rowY, INNER_W, eventRowH);
    ctx.strokeStyle = 'rgba(128, 255, 44, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(PAD, rowY, INNER_W, eventRowH);

    const evtSize = fitTextSize(ctx, eventTitle, INNER_W - 48, 23, 16, '600', monoFont);
    ctx.font = `600 ${evtSize}px ${monoFont}`;
    ctx.fillStyle = '#f4f4f5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(eventTitle, W / 2, rowY + eventRowH / 2 + 1, INNER_W - 48);
  });

  // 7. Bottom Centered QR Section
  const footerY = H - footerH;
  const qrStripY = footerY - qrStripH;

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, qrStripY, W, qrStripH);

  ctx.save();
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(0, qrStripY);
  ctx.lineTo(W, qrStripY);
  ctx.stroke();
  ctx.restore();

  const qrOuterS = 228;
  const qrInnerPad = 16;
  const qrX = (W - qrOuterS) / 2;
  const qrY = qrStripY + (qrStripH - qrOuterS) / 2;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrX, qrY, qrOuterS, qrOuterS);
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 3;
  ctx.strokeRect(qrX, qrY, qrOuterS, qrOuterS);

  if (params.qrCanvas) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      params.qrCanvas,
      qrX + qrInnerPad,
      qrY + qrInnerPad,
      qrOuterS - qrInnerPad * 2,
      qrOuterS - qrInnerPad * 2
    );
    ctx.imageSmoothingEnabled = true;
  }

  // 8. Official Footer Bar
  ctx.fillStyle = '#721199';
  ctx.fillRect(0, footerY, W, footerH);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = `700 20px ${monoFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('COLLEGE OF APPLIED SCIENCE (IHRD), VAZHAKKAD', W / 2, footerY + footerH / 2 + 1);

  // Outer Card Border (drawn last for crisp edges)
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  // Trigger Download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${params.passCode}-id-pass.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
