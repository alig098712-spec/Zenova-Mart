import { Currency, Order } from '../types';

export function sanitizeText(input: string): string {
  return String(input ?? '')
    .replace(/[<>]/g, '')
    .trim();
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatCurrency(
  usdAmount: number,
  currency: Currency,
  rates: Record<Currency, number>
): string {
  const rate = rates[currency] ?? 1;
  const converted = usdAmount * rate;
  if (currency === 'PKR') {
    return `Rs. ${Math.round(converted).toLocaleString('en-US')}`;
  }
  if (currency === 'EUR') {
    return `€${converted.toFixed(2)}`;
  }
  return `$${converted.toFixed(2)}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function compressImageToBase64(file: File, maxDim = 640, maxChars = 140000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const tryEncode = (targetMaxDim: number, quality: number): string => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          if (width > targetMaxDim || height > targetMaxDim) {
            const ratio = Math.min(targetMaxDim / width, targetMaxDim / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return String(reader.result);
          // Preserve transparency if PNG/WebP logo, else JPEG
          const isPngLike = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/svg+xml';
          if (isPngLike && targetMaxDim <= 360) {
            ctx.drawImage(img, 0, 0, width, height);
            const webp = canvas.toDataURL('image/webp', quality);
            if (webp.startsWith('data:image/webp') && webp.length <= maxChars) return webp;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let dim = maxDim;
        let q = 0.8;
        let result = tryEncode(dim, q);
        while (result.length > maxChars && (q > 0.45 || dim > 240)) {
          if (q > 0.5) {
            q = Number((q - 0.12).toFixed(2));
          } else {
            dim = Math.round(dim * 0.75);
            q = 0.72;
          }
          result = tryEncode(dim, q);
        }
        resolve(result);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function escapeCsvCell(val: string | number | boolean | undefined): string {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        row.push(cell.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

export function formatWhatsAppDigits(rawNumber?: string): string {
  const digits = String(rawNumber ?? '').replace(/[^\d]/g, '');
  if (!digits) return '923367887262';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length >= 10) return `92${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppOrderMessage(
  order: Order,
  formatPriceFn: (usd: number) => string,
  storeName = 'Zenova Mart'
): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const itemLines = order.items
    .map((it, idx) => {
      const variantPart = it.variantLabel ? ` (${it.variantLabel})` : '';
      const productUrl = origin ? `${origin}/#/product/${it.productId}` : '';
      const imgUrl =
        it.image && /^https?:\/\//i.test(it.image)
          ? it.image
          : it.image && it.image.startsWith('/') && origin
          ? `${origin}${it.image}`
          : '';
      const lines = [
        `${idx + 1}. ${it.title}${variantPart}`,
        `   Qty: ${it.quantity} × ${formatPriceFn(it.unitPrice)} = ${formatPriceFn(it.unitPrice * it.quantity)}`,
      ];
      if (imgUrl) lines.push(`   Image: ${imgUrl}`);
      if (productUrl) lines.push(`   Product: ${productUrl}`);
      return lines.join('\n');
    })
    .join('\n');

  const lines = [
    `*${storeName} — New WhatsApp Order*`,
    `Order ID: *${order.id}*`,
    `Payment: Cash on Delivery (COD)`,
    `Delivery Speed: ${order.shippingMethod}`,
    '',
    '*Customer Details*',
    `Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `Email: ${order.customerEmail}`,
    `Address: ${order.shippingAddress.street}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}`,
    '',
    '*Ordered Items*',
    itemLines,
    '',
    `Subtotal: ${formatPriceFn(order.subtotal)}`,
    ...(order.discount > 0 ? [`Discount: -${formatPriceFn(order.discount)}`] : []),
    `Shipping: ${order.shippingFee === 0 ? 'Free' : formatPriceFn(order.shippingFee)}`,
    `Tax: ${formatPriceFn(order.tax)}`,
    `*Total Payable on Delivery: ${formatPriceFn(order.total)}*`,
  ];

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  order: Order,
  whatsappNumber: string | undefined,
  formatPriceFn: (usd: number) => string,
  storeName = 'Zenova Mart'
): string {
  const digits = formatWhatsAppDigits(whatsappNumber || '03367887262');
  const text = buildWhatsAppOrderMessage(order, formatPriceFn, storeName);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

