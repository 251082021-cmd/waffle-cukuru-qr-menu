import { Hono } from 'hono'
import QRCode from 'qrcode'

type Bindings = {
  DB: D1Database
  PHOTOS: KVNamespace
  ADMIN_PIN: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/qr', async (c) => {
  const url = 'https://waffle-cukuru-qr-menu.wafflecukuru.workers.dev/'
  
  // Cloudflare Workers uyumlu saf SVG üretimi (Hata vermez, Node.js bağımlılığı yoktur)
  const svgString = await QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    color: {
      dark: '#1c1917',
      light: '#ffffff'
    }
  })

  // SVG'yi data URI formatına çevirip img etiketi içinde sunuyoruz
  const svgBase64 = btoa(unescape(encodeURIComponent(svgString)))
  const dataUrl = `data:image/svg+xml;base64,${svgBase64}`

  return c.html(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Waffle Çukuru | QR Menü</title>
      <style>
        body {
          font-family: system-ui, -apple-system, sans-serif;
          background: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          padding: 20px;
          box-sizing: border-box;
        }
        .card {
          background: #ffffff;
          padding: 28px;
          border-radius: 20px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.08);
          text-align: center;
          max-width: 340px;
          width: 100%;
        }
        .qr-box {
          width: 100%;
          margin: 0 auto;
        }
        .qr-box svg {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 12px;
        }
        h2 { margin: 16px 0 6px 0; color: #1e293b; font-size: 18px; }
        p { color: #64748b; font-size: 13px; margin: 0 0 18px 0; word-break: break-all; }
        .btn {
          display: inline-block;
          background: #c2410c;
          color: white;
          text-decoration: none;
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 13px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="qr-box">
          ${svgString}
        </div>
        <h2>Waffle Çukuru Menü</h2>
        <p>${url}</p>
        <a href="${dataUrl}" download="waffle-cukuru-qr.svg" class="btn">QR Kodu İndir (Baskı İçin SVG)</a>
      </div>
    </body>
    </html>
  `)
})

const DEFAULT_LOGO_SVG = `
<svg viewBox="0 0 1000 1000" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M500 285 C478 230 435 155 355 145 C295 138 290 200 325 250 C355 292 440 285 490 295" stroke="currentColor" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M505 285 C518 200 585 105 680 115 C740 122 735 195 685 248 C635 302 540 288 505 292" stroke="currentColor" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M660 148 C630 190 565 240 525 260" stroke="currentColor" stroke-width="26" stroke-linecap="round"/>
  <path d="M500 290 C345 290 215 395 195 545 C175 690 260 805 375 860 C420 882 455 860 475 915 C485 940 515 940 525 915 C545 860 580 882 625 860 C740 805 825 690 805 545 C785 395 655 290 500 290 Z" stroke="currentColor" stroke-width="34" stroke-linejoin="round"/>
  <circle cx="500" cy="565" r="260" stroke="currentColor" stroke-width="32"/>
  <path d="M400 380 L400 645 M500 365 L500 645 M600 380 L600 645" stroke="currentColor" stroke-width="30" stroke-linecap="round"/>
  <path d="M315 495 L685 495 M315 580 L685 580" stroke="currentColor" stroke-width="30" stroke-linecap="round"/>
  <path d="M260 670 C285 640 330 640 355 675 C375 705 410 705 435 670 C460 635 540 635 565 670 C590 705 625 705 645 675 C670 640 715 640 740 670 C740 770 685 830 625 830 C585 830 575 775 540 775 C510 775 495 865 465 865 C435 865 420 775 390 775 C355 775 345 830 305 830 C245 830 260 750 260 670 Z" fill="currentColor"/>
  <path d="M300 780 C330 780 345 835 375 835 C405 835 415 780 445 780 C475 780 485 885 515 885 C545 885 555 780 585 780 C615 780 630 835 660 835 C685 835 715 805 730 775" stroke="currentColor" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="500" cy="705" r="16" fill="var(--bg-main, #1c0f0a)"/>
  <circle cx="435" cy="795" r="16" fill="var(--bg-main, #1c0f0a)"/>
  <circle cx="565" cy="795" r="16" fill="var(--bg-main, #1c0f0a)"/>
</svg>
`

function wrapDescription(text: string, limit = 59): string {
  if (!text) return ''
  const paragraphs = text.split('\n')
  return paragraphs.map(p => {
    const words = p.split(' ')
    let currentLine = ''
    const lines: string[] = []
    for (const word of words) {
      if ((currentLine + (currentLine ? ' ' : '') + word).length > limit) {
        if (currentLine) lines.push(currentLine)
        if (word.length > limit) {
          let rem = word
          while (rem.length > limit) {
            lines.push(rem.slice(0, limit))
            rem = rem.slice(limit)
          }
          currentLine = rem
        } else {
          currentLine = word
        }
      } else {
        currentLine = currentLine ? `${currentLine} ${word}` : word
      }
    }
    if (currentLine) lines.push(currentLine)
    return lines.join('<br>')
  }).join('<br>')
}

// 1. KV Görsel Endpoint
app.get('/img/:id', async (c) => {
  const id = c.req.param('id')
  const image = await c.env.PHOTOS.get(id, 'arrayBuffer')
  if (!image) return c.notFound()
  return new Response(image, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=604800, immutable'
    }
  })
})

// 2. Müşteri Menü Ekranı (/)
app.get('/', async (c) => {
  const [settingsRaw, productsRes] = await Promise.all([
    c.env.PHOTOS.get('site_settings'),
    c.env.DB.prepare("SELECT * FROM products WHERE is_available = 1 ORDER BY display_order ASC, id DESC").all()
  ])

  let settings: any = { logoShape: 'circle', hasCustomLogo: false, hasCustomBg: false, logoUrl: '', bgUrl: '', themeColors: null }
  if (settingsRaw) {
    try { settings = { ...settings, ...JSON.parse(settingsRaw) } } catch (e) {}
  }

  const results = productsRes.results || []
  const waffles = results.filter((p: any) => p.category === 'waffle' || (!p.category?.startsWith('icecek') && p.category !== 'sicak_icecek' && p.category !== 'soguk_icecek'))
  const hotDrinks = results.filter((p: any) => p.category === 'sicak_icecek')
  const coldDrinks = results.filter((p: any) => p.category === 'soguk_icecek' || p.category === 'icecek')

  const waffleCards = waffles.map((p: any) => `
    <div class="menu-item">
      ${p.image_url ? `
        <div class="img-wrapper">
          <img src="${p.image_url}" alt="${p.title}" loading="lazy">
        </div>
      ` : `
        <div class="img-wrapper placeholder-img">
          <div style="width:75px; height:75px; color:var(--primary);">${DEFAULT_LOGO_SVG}</div>
        </div>
      `}
      <div class="item-details">
        <div class="item-header">
          <h3 class="item-title">${p.title}</h3>
          <span class="item-price">${p.price} ₺</span>
        </div>
        ${p.description ? `<p class="item-desc">${wrapDescription(p.description)}</p>` : ''}
      </div>
    </div>
  `).join('')

  const renderDrinkTable = (items: any[]) => items.map((d: any) => `
    <tr class="drink-row">
      <td class="drink-name">
        <strong>${d.title}</strong>
        ${d.description ? `<small>${wrapDescription(d.description, 40)}</small>` : ''}
      </td>
      <td class="drink-price">${d.price} ₺</td>
    </tr>
  `).join('')

  // Arka plana göre dinamik türetilen CSS değişkenleri
  let dynamicColorsCss = ''
  if (settings.hasCustomBg && settings.themeColors) {
    const tc = settings.themeColors
    dynamicColorsCss = `
      :root {
        --primary: ${tc.primary};
        --primary-dark: ${tc.primaryDark};
        --card-bg: ${tc.cardBg};
        --border: ${tc.border};
        --text-main: ${tc.textMain};
        --text-muted: ${tc.textMuted};
        --price-bg: ${tc.priceBg};
        --price-border: ${tc.priceBorder};
        --tab-bg: ${tc.tabBg};
        --tab-active-bg: ${tc.tabActiveBg};
        --tab-active-text: ${tc.tabActiveText};
        --table-header-bg: ${tc.tableHeaderBg};
        --row-even-bg: ${tc.rowEvenBg};
      }
    `
  }

  return c.html(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <title>Waffle Çukuru | Menü</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
      <style>
        :root {
          --bg-main: #fff8f3;
          --bg-gradient: radial-gradient(circle at 10% 15%, #ffedd5 0%, #fed7aa 25%, #fecdd3 55%, #ffe4e6 85%, #fff8f3 100%);
          --orb-1: rgba(244, 63, 94, 0.28);
          --orb-2: rgba(249, 115, 22, 0.3);
          --orb-3: rgba(234, 179, 8, 0.24);
          
          --logo-color: #27140e;
          --logo-bg: rgba(255, 255, 255, 0.95);
          --watermark-opacity: 0.12;

          --card-bg: rgba(255, 255, 255, 0.88);
          --text-main: #1c1917;
          --text-muted: #44403c;
          --border: rgba(251, 146, 60, 0.45);
          --card-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);

          --primary: #c2410c;
          --primary-dark: #7c2d12;
          --tab-bg: rgba(255, 237, 213, 0.9);
          --tab-active-bg: #ffffff;
          --tab-active-text: #7c2d12;
          --price-bg: #fff7ed;
          --price-border: rgba(234, 88, 12, 0.35);
          --table-header-bg: rgba(254, 215, 170, 0.95);
          --row-even-bg: rgba(255, 255, 255, 0.5);
          --row-border: rgba(251, 146, 60, 0.2);
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --bg-main: #170d08;
            --bg-gradient: radial-gradient(circle at 15% 15%, #2a110a 0%, #1f0b06 35%, #18080c 70%, #120708 100%);
            --orb-1: rgba(225, 29, 72, 0.32);
            --orb-2: rgba(234, 88, 12, 0.35);
            --orb-3: rgba(147, 51, 234, 0.22);

            --logo-color: #fef08a;
            --logo-bg: rgba(42, 17, 10, 0.92);
            --watermark-opacity: 0.15;

            --card-bg: rgba(36, 20, 15, 0.85);
            --text-main: #fafaf9;
            --text-muted: #e7e5e4;
            --border: rgba(234, 88, 12, 0.35);
            --card-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);

            --primary: #fb923c;
            --primary-dark: #ffedd5;
            --tab-bg: rgba(46, 26, 21, 0.88);
            --tab-active-bg: #431407;
            --tab-active-text: #ffedd5;
            --price-bg: rgba(124, 45, 18, 0.55);
            --price-border: rgba(251, 146, 60, 0.4);
            --table-header-bg: rgba(67, 20, 7, 0.92);
            --row-even-bg: rgba(46, 26, 21, 0.45);
            --row-border: rgba(120, 53, 15, 0.35);
          }
        }

        ${dynamicColorsCss}

        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: var(--text-main);
          min-height: 100vh;
          background: var(--bg-gradient);
          position: relative;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
        }

        ${settings.hasCustomBg && settings.bgUrl ? `
          .custom-bg-fixed {
            position: fixed;
            top: 0; left: 0; width: 100vw; height: 100vh;
            background-image: url('${settings.bgUrl}');
            background-size: cover;
            background-position: center;
            z-index: -3;
          }
          .custom-bg-overlay {
            position: fixed;
            top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0, 0, 0, 0.3);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            z-index: -2;
          }
        ` : ''}

        .color-orb {
          position: fixed;
          border-radius: 50%;
          filter: blur(75px);
          z-index: -2;
          pointer-events: none;
        }
        .orb-1 { width: 320px; height: 320px; background: var(--orb-1); top: -60px; right: -50px; }
        .orb-2 { width: 280px; height: 280px; background: var(--orb-2); top: 38%; left: -60px; }
        .orb-3 { width: 340px; height: 340px; background: var(--orb-3); bottom: -40px; right: -40px; }

        .bg-watermark {
          position: fixed;
          top: 52%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 88vw;
          max-width: 450px;
          color: var(--logo-color);
          opacity: var(--watermark-opacity);
          filter: blur(1.5px);
          z-index: -1;
          pointer-events: none;
        }

        .container {
          padding: 14px;
          max-width: 480px;
          margin: 0 auto;
        }

        header {
          text-align: center;
          padding: 20px 0 12px 0;
        }
        
        .brand-logo-wrapper {
          width: 96px;
          height: 96px;
          margin: 0 auto 10px auto;
          background: var(--logo-bg);
          border-radius: ${settings.logoShape === 'square' ? '22px' : '50%'};
          border: 2.5px solid var(--border);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--logo-color);
          overflow: hidden;
        }
        .brand-logo-wrapper svg { width: 82px; height: 82px; }
        
        /* LOGO KENDİ DOĞAL RENKLERİYLE ÇIKAR, FİLTRE VEYA BLEND ASLA UYGULANMAZ */
        .custom-logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        
        h1 {
          font-size: 26px;
          font-weight: 800;
          color: var(--primary-dark);
          letter-spacing: -0.4px;
          text-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
        .tagline {
          font-size: 13.5px;
          color: var(--text-muted);
          margin-top: 3px;
          font-weight: 800;
          text-shadow: 0 1px 4px rgba(0,0,0,0.15);
        }

        .tab-container {
          display: flex;
          background: var(--tab-bg);
          padding: 5px;
          border-radius: 16px;
          margin: 16px 0;
          gap: 6px;
          backdrop-filter: blur(12px);
          border: 1px solid var(--border);
        }
        .tab-btn {
          flex: 1;
          padding: 10px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          font-weight: 800;
          font-size: 14px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
        }
        .tab-btn.active {
          background: var(--tab-active-bg);
          color: var(--tab-active-text);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
        }

        .tab-content { display: none; }
        .tab-content.active { display: block; }

        .menu-list { display: flex; flex-direction: column; gap: 16px; }
        .menu-item {
          background: var(--card-bg);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: var(--card-shadow);
          border: 1.5px solid var(--border);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
        }
        .img-wrapper { width: 100%; height: 185px; background: rgba(0, 0, 0, 0.08); overflow: hidden; }
        .img-wrapper img { width: 100%; height: 100%; object-fit: cover; }
        .placeholder-img { display: flex; align-items: center; justify-content: center; background: rgba(254, 215, 170, 0.15); }
        .item-details { padding: 16px; }
        .item-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 8px; }
        .item-title { font-size: 17.5px; font-weight: 800; color: var(--text-main); }
        .item-price {
          background: var(--price-bg);
          color: var(--primary);
          padding: 6px 12px;
          border-radius: 12px;
          font-size: 15.5px;
          font-weight: 800;
          white-space: nowrap;
          border: 1.5px solid var(--price-border);
        }
        .item-desc {
          font-size: 13.5px;
          line-height: 1.6;
          color: var(--text-muted);
          font-weight: 700;
          word-break: break-word;
          white-space: pre-line;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          font-weight: 800;
          color: var(--primary-dark);
          margin: 18px 0 8px 4px;
          text-shadow: 0 1px 4px rgba(0,0,0,0.15);
        }
        .section-header:first-child { margin-top: 4px; }
        .drink-table-card {
          background: var(--card-bg);
          border-radius: 18px;
          border: 1.5px solid var(--border);
          box-shadow: var(--card-shadow);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          overflow: hidden;
          margin-bottom: 16px;
        }
        .drink-table { width: 100%; border-collapse: collapse; text-align: left; }
        .drink-table th { background: var(--table-header-bg); color: var(--primary-dark); padding: 11px 14px; font-size: 13px; font-weight: 800; }
        .drink-row { border-bottom: 1px solid var(--row-border); }
        .drink-row:last-child { border-bottom: none; }
        .drink-row:nth-child(even) { background: var(--row-even-bg); }
        .drink-name { padding: 11px 14px; font-size: 14px; }
        .drink-name small {
          display: block;
          color: var(--text-muted);
          font-size: 12px;
          font-weight: 700;
          margin-top: 3px;
        }
        .drink-price { padding: 11px 14px; text-align: right; font-weight: 800; color: var(--primary); font-size: 15px; white-space: nowrap; }
        footer { text-align: center; padding: 28px 0 16px 0; font-size: 12px; color: var(--text-muted); font-weight: 700; }
      </style>
    </head>
    <body>
      ${settings.hasCustomBg && settings.bgUrl ? `
        <div class="custom-bg-fixed"></div>
        <div class="custom-bg-overlay"></div>
      ` : `
        <div class="color-orb orb-1"></div>
        <div class="color-orb orb-2"></div>
        <div class="color-orb orb-3"></div>
        <div class="bg-watermark">${DEFAULT_LOGO_SVG}</div>
      `}

      <div class="container">
        <header>
          <div class="brand-logo-wrapper">
            ${settings.hasCustomLogo && settings.logoUrl ? `<img src="${settings.logoUrl}" class="custom-logo-img">` : DEFAULT_LOGO_SVG}
          </div>
          <h1>Waffle Çukuru</h1>
          <p class="tagline">Taptaze Çıtır Lezzetler</p>
        </header>

        <div class="tab-container">
          <button class="tab-btn active" onclick="switchTab('waffle')">🧇 Waffle Çeşitleri</button>
          <button class="tab-btn" onclick="switchTab('drink')">🥤 İçecekler</button>
        </div>

        <div id="tab-waffle" class="tab-content active">
          <div class="menu-list">
            ${waffleCards || '<p style="text-align:center; padding:30px; color:var(--text-muted); font-weight:700;">Henüz waffle eklenmemiş.</p>'}
          </div>
        </div>

        <div id="tab-drink" class="tab-content">
          <div class="section-header">☕ Sıcak İçecekler</div>
          <div class="drink-table-card">
            <table class="drink-table">
              <thead>
                <tr><th>Ürün</th><th style="text-align:right;">Fiyat</th></tr>
              </thead>
              <tbody>
                ${hotDrinks.length ? renderDrinkTable(hotDrinks) : '<tr><td colspan="2" style="text-align:center; padding:16px; color:var(--text-muted); font-weight:700;">Sıcak içecek eklenmemiş.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div class="section-header">🧊 Soğuk İçecekler</div>
          <div class="drink-table-card">
            <table class="drink-table">
              <thead>
                <tr><th>Ürün</th><th style="text-align:right;">Fiyat</th></tr>
              </thead>
              <tbody>
                ${coldDrinks.length ? renderDrinkTable(coldDrinks) : '<tr><td colspan="2" style="text-align:center; padding:16px; color:var(--text-muted); font-weight:700;">Soğuk içecek eklenmemiş.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <footer>Waffle Çukuru © Tüm Hakları Saklıdır.</footer>
      </div>

      <script>
        function switchTab(type) {
          const btns = document.querySelectorAll('.tab-btn');
          btns[0].classList.toggle('active', type === 'waffle');
          btns[1].classList.toggle('active', type === 'drink');
          document.getElementById('tab-waffle').classList.toggle('active', type === 'waffle');
          document.getElementById('tab-drink').classList.toggle('active', type === 'drink');
        }
      </script>
    </body>
    </html>
  `)
})

// 3. Dükkan Sahibi Yönetim Paneli (/admin)
app.get('/admin', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <title>Yönetim | Waffle Çukuru</title>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
      <style>
        :root {
          --primary: #c2410c;
          --bg: #f8fafc;
          --card: #ffffff;
          --text: #0f172a;
          --muted: #64748b;
          --border: #e2e8f0;
          --danger: #ef4444;
          --logo-color: #27140e;
          --logo-bg: rgba(254, 215, 170, 0.45);
          --logo-border: rgba(251, 146, 60, 0.5);
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --primary: #fb923c;
            --bg: #120e0c;
            --card: rgba(36, 23, 20, 0.85);
            --text: #fafaf9;
            --muted: #a8a29e;
            --border: rgba(120, 53, 15, 0.4);
            --danger: #f87171;
            --logo-color: #fef08a;
            --logo-bg: rgba(67, 20, 7, 0.85);
            --logo-border: rgba(251, 146, 60, 0.4);
          }
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: var(--bg);
          color: var(--text);
          min-height: 100vh;
        }

        #loginGate {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 20px;
        }
        .login-card {
          width: 100%;
          max-width: 380px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 28px 24px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          text-align: center;
        }
        .login-badge {
          width: 60px;
          height: 60px;
          margin: 0 auto 16px auto;
          background: var(--logo-bg);
          border: 1.5px solid var(--logo-border);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--logo-color);
        }
        .login-badge svg { width: 44px; height: 44px; }
        .login-title { font-size: 20px; font-weight: 800; margin-bottom: 6px; }
        .login-desc { font-size: 13px; color: var(--muted); margin-bottom: 20px; }
        .login-pin-input {
          width: 100%;
          padding: 14px;
          font-size: 20px;
          text-align: center;
          letter-spacing: 6px;
          font-weight: 800;
          border: 2px solid var(--border);
          border-radius: 12px;
          background: var(--bg);
          color: var(--text);
          margin-bottom: 14px;
        }
        .login-pin-input:focus { outline: none; border-color: var(--primary); }

        #adminApp {
          display: none;
          max-width: 540px;
          margin: 0 auto;
          padding: 16px;
        }

        .panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--border);
        }
        .header-left { display: flex; align-items: center; gap: 10px; }
        .admin-logo-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #ffffff;
          border: 1.5px solid var(--logo-border);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--logo-color);
          overflow: hidden;
        }
        .admin-logo-circle svg { width: 30px; height: 30px; }
        .admin-logo-circle img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        h2 { font-size: 18px; font-weight: 800; }
        .header-actions { display: flex; align-items: center; gap: 8px; }
        .btn-link { font-size: 12px; font-weight: 700; color: var(--primary); text-decoration: none; padding: 6px 10px; }
        .btn-logout { background: rgba(239, 68, 68, 0.12); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.25); padding: 6px 10px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; }

        .admin-nav {
          display: flex;
          gap: 6px;
          background: rgba(148, 163, 184, 0.15);
          padding: 4px;
          border-radius: 12px;
          margin-bottom: 18px;
        }
        .admin-nav-btn {
          flex: 1;
          padding: 9px;
          border: none;
          background: transparent;
          color: var(--muted);
          font-size: 13px;
          font-weight: 800;
          border-radius: 9px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .admin-nav-btn.active {
          background: var(--card);
          color: var(--primary);
          box-shadow: 0 2px 6px rgba(0,0,0,0.06);
        }

        .tab-panel { display: none; }
        .tab-panel.active { display: block; }

        .card {
          background: var(--card);
          padding: 16px;
          border-radius: 14px;
          border: 1px solid var(--border);
          box-shadow: 0 2px 4px rgba(0,0,0,0.03);
          margin-bottom: 14px;
        }
        .card-title { font-size: 15px; font-weight: 700; margin-bottom: 12px; }

        .category-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 800;
          margin: 18px 0 10px 0;
        }
        .cat-header-waffle { background: rgba(254, 215, 170, 0.4); color: #ea580c; border: 1px solid rgba(251, 146, 60, 0.3); }
        .cat-header-sicak { background: rgba(254, 205, 211, 0.4); color: #e11d48; border: 1px solid rgba(244, 63, 94, 0.3); }
        .cat-header-soguk { background: rgba(224, 242, 254, 0.4); color: #0284c7; border: 1px solid rgba(56, 189, 248, 0.3); }

        .input-group { margin-bottom: 12px; }
        label { display: block; font-size: 12px; font-weight: 700; color: var(--muted); margin-bottom: 4px; }
        input, textarea, select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          background: var(--card);
          color: var(--text);
        }
        textarea { resize: vertical; min-height: 55px; }
        input:focus, textarea:focus, select:focus { outline: none; border-color: var(--primary); }

        .btn {
          width: 100%;
          padding: 11px;
          border: none;
          border-radius: 8px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
        }
        .btn-primary { background: var(--primary); color: white; margin-top: 4px; }
        .btn-secondary { background: #0284c7; color: white; }
        .btn-outline-danger { background: transparent; color: var(--danger); border: 1px solid var(--danger); font-size: 12px; padding: 6px 10px; border-radius: 6px; cursor: pointer; }

        .product-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 12px;
          margin-bottom: 10px;
        }
        .product-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          gap: 6px;
        }
        .order-arrows { display: flex; gap: 4px; }
        .btn-arrow {
          background: rgba(148, 163, 184, 0.2);
          color: var(--text);
          border: none;
          border-radius: 6px;
          width: 32px;
          height: 32px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .btn-arrow:active { opacity: 0.7; }
        .btn-actions { display: flex; gap: 6px; margin-left: auto; }
        .row-inputs { display: flex; gap: 8px; margin-bottom: 6px; }
        .row-inputs input[type="number"] { width: 85px; font-weight: 700; }
        .photo-preview-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px dashed var(--border);
        }
        .mini-img {
          width: 40px;
          height: 40px;
          border-radius: 6px;
          object-fit: cover;
          border: 1px solid var(--border);
        }
        .btn-save { background: #0284c7; color: white; padding: 6px 12px; font-size: 12px; font-weight: 700; border: none; border-radius: 6px; cursor: pointer; }
        .btn-delete { background: rgba(239, 68, 68, 0.15); color: var(--danger); padding: 6px 10px; font-size: 12px; font-weight: 700; border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 6px; cursor: pointer; }

        .site-preview-row {
          display: flex;
          gap: 12px;
          align-items: center;
          margin-top: 8px;
          padding: 8px 10px;
          background: rgba(148, 163, 184, 0.1);
          border-radius: 8px;
        }
      </style>
    </head>
    <body>
      <div id="loginGate">
        <div class="login-card">
          <div class="login-badge">${DEFAULT_LOGO_SVG}</div>
          <div class="login-title">Yönetici Girişi</div>
          <div class="login-desc">Devam etmek için 6 haneli PIN kodunuzu girin.</div>
          <input type="password" id="gatePinInput" class="login-pin-input" maxlength="6" placeholder="••••••" autofocus onkeydown="if(event.key==='Enter') verifyAndUnlock()">
          <button class="btn btn-primary" id="loginBtn" onclick="verifyAndUnlock()">Paneli Aç</button>
        </div>
      </div>

      <div id="adminApp">
        <div class="panel-header">
          <div class="header-left">
            <div class="admin-logo-circle" id="adminHeaderLogo">
              ${DEFAULT_LOGO_SVG}
            </div>
            <h2>Waffle Çukuru</h2>
          </div>
          <div class="header-actions">
            <a href="/" target="_blank" class="btn-link">Menüyü Gör ↗</a>
            <button class="btn-logout" onclick="logout()">Kilitle / Çıkış</button>
          </div>
        </div>

        <div class="admin-nav">
          <button class="admin-nav-btn active" id="navBtnProducts" onclick="switchAdminTab('products')">📦 Ürün Yönetimi</button>
          <button class="admin-nav-btn" id="navBtnSettings" onclick="switchAdminTab('settings')">🎨 Site Yönetimi</button>
        </div>

        <!-- SEKME 1: ÜRÜN YÖNETİMİ -->
        <div id="panelProducts" class="tab-panel active">
          <div class="card">
            <div class="card-title">➕ Yeni Ürün Ekle</div>
            <div class="input-group">
              <label>Kategori</label>
              <select id="newCategory">
                <option value="waffle">🧇 Waffle Çeşidi</option>
                <option value="sicak_icecek">☕ Sıcak İçecek</option>
                <option value="soguk_icecek">🧊 Soğuk İçecek</option>
              </select>
            </div>
            <div class="input-group">
              <label>Ürün Adı</label>
              <input type="text" id="newTitle" placeholder="Örn: Klasik Waffle, Çay veya Limonata">
            </div>
            <div class="input-group">
              <label>Fiyat (TL)</label>
              <input type="number" id="newPrice" placeholder="Örn: 180" step="0.5">
            </div>
            <div class="input-group">
              <label>Açıklama (Enter ile alt satıra geçebilirsiniz)</label>
              <textarea id="newDesc" placeholder="Örn: Çikolata, çilek, muz"></textarea>
            </div>
            <div class="input-group">
              <label>Fotoğraf (İçecekler için opsiyonel)</label>
              <input type="file" id="newFile" accept="image/*">
            </div>
            <button class="btn btn-primary" id="addBtn" onclick="addNewProduct()">Menüye Ekle</button>
          </div>

          <h3 style="margin:20px 0 6px 0; font-size:16px;">Kategorilere Göre Ürün Listesi</h3>
          <div id="productList">Yükleniyor...</div>
        </div>

        <!-- SEKME 2: SİTE YÖNETİMİ -->
        <div id="panelSettings" class="tab-panel">
          <div class="card">
            <div class="card-title">🎨 Logo & Görsel Ayarları</div>
            
            <div class="input-group">
              <label>Logo Şekli</label>
              <select id="settingLogoShape">
                <option value="circle">⭕ Yuvarlak (Dairesel)</option>
                <option value="square">🔲 Kare (Hafif Yuvarlatılmış Köşeler)</option>
              </select>
            </div>

            <div class="input-group">
              <label>Özel Logo Yükle (Orijinal renkleri bozulmaz)</label>
              <input type="file" id="settingLogoFile" accept="image/*">
              <div class="site-preview-row" id="logoStatusRow">
                <span style="font-size:12px; flex:1;" id="logoStatusText">Varsayılan amblem aktif</span>
                <button class="btn-outline-danger" onclick="resetSetting('logo')">Varsayılana Sıfırla</button>
              </div>
            </div>

            <div class="input-group" style="margin-top:14px;">
              <label>Özel Arka Plan Görseli Yükle (Menü renkleri buna göre otomatik dengelenir)</label>
              <input type="file" id="settingBgFile" accept="image/*">
              <div class="site-preview-row" id="bgStatusRow">
                <span style="font-size:12px; flex:1;" id="bgStatusText">Varsayılan renkli arka plan aktif</span>
                <button class="btn-outline-danger" onclick="resetSetting('bg')">Varsayılana Sıfırla</button>
              </div>
            </div>

            <button class="btn btn-secondary" id="saveSiteBtn" onclick="saveSiteSettings()">Site Ayarlarını & Renkleri Kaydet</button>
          </div>
        </div>
      </div>

      <script>
        let sessionPin = localStorage.getItem('menu_admin_pin') || '';
        let allProducts = [];
        let currentSettings = {};

        window.addEventListener('DOMContentLoaded', () => {
          if (sessionPin && sessionPin.length === 6) {
            document.getElementById('gatePinInput').value = sessionPin;
            verifyAndUnlock(true);
          }
        });

        async function verifyAndUnlock(isAuto = false) {
          const pin = document.getElementById('gatePinInput').value.trim();
          if (pin.length !== 6) {
            if (!isAuto) alert('Lütfen tam 6 haneli PIN girin.');
            return;
          }

          const loginBtn = document.getElementById('loginBtn');
          loginBtn.innerText = 'Doğrulanıyor...';
          loginBtn.disabled = true;

          try {
            const res = await fetch('/api/verify-pin', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ pin })
            });

            loginBtn.innerText = 'Paneli Aç';
            loginBtn.disabled = false;

            if (res.ok) {
              sessionPin = pin;
              localStorage.setItem('menu_admin_pin', pin);
              document.getElementById('loginGate').style.display = 'none';
              document.getElementById('adminApp').style.display = 'block';
              loadSettings();
              loadProducts();
            } else {
              localStorage.removeItem('menu_admin_pin');
              if (!isAuto) alert('Hatalı PIN kodu! Lütfen tekrar deneyin.');
            }
          } catch (e) {
            loginBtn.innerText = 'Paneli Aç';
            loginBtn.disabled = false;
            alert('Sunucuya bağlanılamadı.');
          }
        }

        function logout() {
          localStorage.removeItem('menu_admin_pin');
          sessionPin = '';
          document.getElementById('gatePinInput').value = '';
          document.getElementById('adminApp').style.display = 'none';
          document.getElementById('loginGate').style.display = 'flex';
        }

        function switchAdminTab(tab) {
          const isProducts = tab === 'products';
          document.getElementById('navBtnProducts').classList.toggle('active', isProducts);
          document.getElementById('navBtnSettings').classList.toggle('active', !isProducts);
          document.getElementById('panelProducts').classList.toggle('active', isProducts);
          document.getElementById('panelSettings').classList.toggle('active', !isProducts);
        }

        async function loadSettings() {
          try {
            const res = await fetch('/api/settings');
            currentSettings = await res.json();
            document.getElementById('settingLogoShape').value = currentSettings.logoShape || 'circle';

            const logoText = document.getElementById('logoStatusText');
            if (currentSettings.hasCustomLogo && currentSettings.logoUrl) {
              logoText.innerHTML = 'Özel Logo: <img src="' + currentSettings.logoUrl + '" style="width:24px; height:24px; vertical-align:middle; border-radius:4px; margin-left:4px; object-fit:cover;">';
              document.getElementById('adminHeaderLogo').innerHTML = '<img src="' + currentSettings.logoUrl + '" style="width:100%; height:100%; object-fit:cover;">';
            } else {
              logoText.innerText = 'Varsayılan amblem aktif';
            }

            const bgText = document.getElementById('bgStatusText');
            if (currentSettings.hasCustomBg && currentSettings.bgUrl) {
              bgText.innerHTML = 'Özel Arka Plan: <img src="' + currentSettings.bgUrl + '" style="width:24px; height:24px; vertical-align:middle; border-radius:4px; margin-left:4px; object-fit:cover;">';
            } else {
              bgText.innerText = 'Varsayılan renkli arka plan aktif';
            }
          } catch (e) {}
        }

        function compressImage(file, maxDim = 800) {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              let w = img.width, h = img.height;
              if (w > h) {
                if (w > maxDim) { h = Math.round((h * maxDim) / w); w = maxDim; }
              } else {
                if (h > maxDim) { w = Math.round((w * maxDim) / h); h = maxDim; }
              }
              canvas.width = w; canvas.height = h;
              canvas.getContext('2d').drawImage(img, 0, 0, w, h);
              canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.9);
            };
            img.src = URL.createObjectURL(file);
          });
        }

        // Arka plan rengine göre menü elemanlarını uyumlu hale getiren renk motoru
        function calculateAdaptivePalette(file) {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              canvas.width = 40; canvas.height = 40;
              ctx.drawImage(img, 0, 0, 40, 40);
              const data = ctx.getImageData(0, 0, 40, 40).data;

              let r = 0, g = 0, b = 0, count = 0;
              for (let i = 0; i < data.length; i += 16) {
                r += data[i]; g += data[i + 1]; b += data[i + 2];
                count++;
              }
              r = Math.round(r / count);
              g = Math.round(g / count);
              b = Math.round(b / count);

              // Algılanan parlaklık (Perceived Luminance)
              const luminance = (r * 0.299 + g * 0.587 + b * 0.114);
              const isDark = luminance < 135;

              let themeColors = {};
              if (isDark) {
                // Koyu arka plan: Açık, okunaklı yazılar ve sıcak amber vurgular
                themeColors = {
                  primary: '#f59e0b',
                  primaryDark: '#fef3c7',
                  cardBg: 'rgba(' + Math.max(12, r - 15) + ',' + Math.max(12, g - 15) + ',' + Math.max(12, b - 15) + ', 0.85)',
                  border: 'rgba(255, 255, 255, 0.18)',
                  textMain: '#ffffff',
                  textMuted: '#e2e8f0',
                  priceBg: 'rgba(245, 158, 11, 0.25)',
                  priceBorder: 'rgba(245, 158, 11, 0.6)',
                  tabBg: 'rgba(0, 0, 0, 0.45)',
                  tabActiveBg: '#ffffff',
                  tabActiveText: '#0f172a',
                  tableHeaderBg: 'rgba(' + Math.min(255, r + 40) + ',' + Math.min(255, g + 40) + ',' + Math.min(255, b + 40) + ', 0.85)',
                  rowEvenBg: 'rgba(255, 255, 255, 0.05)'
                };
              } else {
                // Açık arka plan: Net, koyu yazılar ve canlı çikolata/kiremit vurgular
                themeColors = {
                  primary: '#c2410c',
                  primaryDark: '#431407',
                  cardBg: 'rgba(255, 255, 255, 0.90)',
                  border: 'rgba(' + Math.max(0, r - 60) + ',' + Math.max(0, g - 60) + ',' + Math.max(0, b - 60) + ', 0.25)',
                  textMain: '#0f172a',
                  textMuted: '#334155',
                  priceBg: '#fff7ed',
                  priceBorder: 'rgba(194, 65, 12, 0.35)',
                  tabBg: 'rgba(255, 255, 255, 0.8)',
                  tabActiveBg: '#c2410c',
                  tabActiveText: '#ffffff',
                  tableHeaderBg: 'rgba(' + r + ',' + g + ',' + b + ', 0.3)',
                  rowEvenBg: 'rgba(0, 0, 0, 0.03)'
                };
              }

              resolve(themeColors);
            };
            img.src = URL.createObjectURL(file);
          });
        }

        async function saveSiteSettings() {
          const btn = document.getElementById('saveSiteBtn');
          btn.innerText = 'İşleniyor & Kaydediliyor...';
          btn.disabled = true;

          const shape = document.getElementById('settingLogoShape').value;
          const logoFileInput = document.getElementById('settingLogoFile');
          const bgFileInput = document.getElementById('settingBgFile');

          const formData = new FormData();
          formData.append('pin', sessionPin);
          formData.append('logoShape', shape);

          if (logoFileInput.files && logoFileInput.files[0]) {
            const compressedLogo = await compressImage(logoFileInput.files[0], 500);
            formData.append('logo', compressedLogo, 'logo.jpg');
          }

          if (bgFileInput.files && bgFileInput.files[0]) {
            const themeColors = await calculateAdaptivePalette(bgFileInput.files[0]);
            formData.append('themeColors', JSON.stringify(themeColors));
            const compressedBg = await compressImage(bgFileInput.files[0], 1200);
            formData.append('bg', compressedBg, 'bg.jpg');
          }

          const res = await fetch('/api/settings', {
            method: 'POST',
            body: formData
          });

          btn.innerText = 'Site Ayarlarını & Renkleri Kaydet';
          btn.disabled = false;

          if (res.ok) {
            alert('Ayarlar kaydedildi!');
            logoFileInput.value = '';
            bgFileInput.value = '';
            loadSettings();
          } else {
            const data = await res.json();
            alert(data.error || 'Ayarlar kaydedilemedi');
          }
        }

        async function resetSetting(type) {
          if (!confirm(type === 'logo' ? 'Logo varsayılan ambleme dönsün mü?' : 'Arka plan ve renkler varsayılana dönsün mü?')) return;

          const res = await fetch('/api/settings/reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin: sessionPin, type })
          });

          if (res.ok) {
            alert('Varsayılana döndürüldü!');
            loadSettings();
          } else {
            alert('İşlem başarısız');
          }
        }

        async function loadProducts() {
          const res = await fetch('/api/products');
          allProducts = await res.json();
          renderGroupedList();
        }

        function renderGroupedList() {
          const container = document.getElementById('productList');
          if (!allProducts.length) {
            container.innerHTML = '<p style="color:var(--muted); font-size:13px; padding:12px 0;">Kayıtlı ürün yok.</p>';
            return;
          }

          const categories = [
            { key: 'waffle', title: '🧇 Waffle Çeşitleri', class: 'cat-header-waffle' },
            { key: 'sicak_icecek', title: '☕ Sıcak İçecekler', class: 'cat-header-sicak' },
            { key: 'soguk_icecek', title: '🧊 Soğuk İçecekler', class: 'cat-header-soguk' }
          ];

          let html = '';

          categories.forEach(cat => {
            const items = allProducts.filter(p => {
              if (cat.key === 'waffle') return p.category === 'waffle' || (!p.category?.startsWith('icecek') && p.category !== 'sicak_icecek' && p.category !== 'soguk_icecek');
              if (cat.key === 'soguk_icecek') return p.category === 'soguk_icecek' || p.category === 'icecek';
              return p.category === cat.key;
            });

            html += \`
              <div class="category-header \${cat.class}">
                <span>\${cat.title}</span>
                <span style="font-size:12px; font-weight:700;">\${items.length} Ürün</span>
              </div>
            \`;

            if (!items.length) {
              html += '<p style="color:var(--muted); font-size:12px; margin-bottom:12px; padding:6px 0;">Bu kategoride ürün bulunmuyor.</p>';
            } else {
              html += items.map((p, index) => \`
                <div class="product-card" id="card-\${p.id}">
                  <div class="product-title-row">
                    <div class="order-arrows">
                      <button class="btn-arrow" \${index === 0 ? 'disabled style="opacity:0.2;"' : ''} onclick="moveOrderCategory(\${p.id}, '\${cat.key}', 'up')">▲</button>
                      <button class="btn-arrow" \${index === items.length - 1 ? 'disabled style="opacity:0.2;"' : ''} onclick="moveOrderCategory(\${p.id}, '\${cat.key}', 'down')">▼</button>
                    </div>
                    <div class="btn-actions">
                      <button class="btn-save" id="btn-save-\${p.id}" onclick="updateProduct(\${p.id})">Kaydet</button>
                      <button class="btn-delete" onclick="deleteProduct(\${p.id}, '\${p.title}')">Sil</button>
                    </div>
                  </div>
                  <div class="edit-controls">
                    <div style="display:flex; gap:8px; margin-bottom:6px;">
                      <div style="flex:1;">
                        <label>Ürün Adı</label>
                        <input type="text" id="title-\${p.id}" value="\${p.title}" style="font-weight:700;">
                      </div>
                      <div style="width:130px;">
                        <label>Kategori</label>
                        <select id="cat-\${p.id}">
                          <option value="waffle" \${p.category === 'waffle' ? 'selected' : ''}>Waffle</option>
                          <option value="sicak_icecek" \${p.category === 'sicak_icecek' ? 'selected' : ''}>Sıcak İçecek</option>
                          <option value="soguk_icecek" \${p.category === 'soguk_icecek' || p.category === 'icecek' ? 'selected' : ''}>Soğuk İçecek</option>
                        </select>
                      </div>
                    </div>

                    <div class="row-inputs">
                      <div style="flex:1;">
                        <label>Açıklama</label>
                        <textarea id="desc-\${p.id}">\${p.description || ''}</textarea>
                      </div>
                      <div>
                        <label>Fiyat (TL)</label>
                        <input type="number" step="0.5" id="price-\${p.id}" value="\${p.price}">
                      </div>
                    </div>

                    <div class="photo-preview-row">
                      \${p.image_url ? \`<img src="\${p.image_url}" class="mini-img">\` : '<span style="font-size:20px;">' + (p.category?.includes('icecek') ? '🥤' : '🧇') + '</span>'}
                      <div style="flex:1;">
                        <label style="margin-bottom:2px;">Fotoğraf Değiştir:</label>
                        <input type="file" id="file-\${p.id}" accept="image/*" style="padding:4px; font-size:11px;">
                      </div>
                    </div>
                  </div>
                </div>
              \`).join('');
            }
          });

          container.innerHTML = html;
        }

        async function moveOrderCategory(id, catKey, direction) {
          const catItems = allProducts.filter(p => {
            if (catKey === 'waffle') return p.category === 'waffle' || (!p.category?.startsWith('icecek') && p.category !== 'sicak_icecek' && p.category !== 'soguk_icecek');
            if (catKey === 'soguk_icecek') return p.category === 'soguk_icecek' || p.category === 'icecek';
            return p.category === catKey;
          });

          const idx = catItems.findIndex(p => p.id === id);
          if (idx === -1) return;
          const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= catItems.length) return;

          const currentItem = catItems[idx];
          const targetItem = catItems[targetIdx];

          const gIdx1 = allProducts.findIndex(p => p.id === currentItem.id);
          const gIdx2 = allProducts.findIndex(p => p.id === targetItem.id);

          const temp = allProducts[gIdx1];
          allProducts[gIdx1] = allProducts[gIdx2];
          allProducts[gIdx2] = temp;
          renderGroupedList();

          fetch('/api/products/' + id + '/move', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin: sessionPin, targetId: targetItem.id })
          }).catch(() => {
            alert('Sıralama sunucuya iletilemedi!');
            loadProducts();
          });
        }

        async function updateProduct(id) {
          const newTitle = document.getElementById('title-' + id).value.trim();
          const newCat = document.getElementById('cat-' + id).value;
          const newPrice = document.getElementById('price-' + id).value;
          const newDesc = document.getElementById('desc-' + id).value;
          const fileInput = document.getElementById('file-' + id);
          const saveBtn = document.getElementById('btn-save-' + id);

          if (!newTitle) {
            alert('Ürün adı boş bırakılamaz.');
            return;
          }

          saveBtn.innerText = '...';
          saveBtn.disabled = true;

          const formData = new FormData();
          formData.append('pin', sessionPin);
          formData.append('title', newTitle);
          formData.append('category', newCat);
          formData.append('price', newPrice);
          formData.append('description', newDesc);
          if (fileInput.files[0]) {
            formData.append('photo', fileInput.files[0]);
          }

          const res = await fetch('/api/products/' + id, {
            method: 'PUT',
            body: formData
          });

          saveBtn.innerText = 'Kaydet';
          saveBtn.disabled = false;

          if (res.ok) {
            alert('Ürün güncellendi!');
            loadProducts();
          } else {
            const data = await res.json();
            alert(data.error || 'İşlem başarısız');
          }
        }

        async function deleteProduct(id, title) {
          if (!confirm('"' + title + '" ürününü silmek istediğinize emin misiniz?')) return;

          const res = await fetch('/api/products/' + id, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin: sessionPin })
          });

          if (res.ok) {
            alert('Ürün silindi!');
            loadProducts();
          } else {
            const data = await res.json();
            alert(data.error || 'Silme işlemi başarısız');
          }
        }

        async function addNewProduct() {
          const category = document.getElementById('newCategory').value;
          const title = document.getElementById('newTitle').value.trim();
          const price = document.getElementById('newPrice').value;
          const description = document.getElementById('newDesc').value;
          const fileInput = document.getElementById('newFile');
          const btn = document.getElementById('addBtn');

          if (!title || !price) {
            alert('Ürün adı ve fiyat alanları zorunludur.');
            return;
          }

          btn.innerText = 'Yükleniyor...';
          btn.disabled = true;

          const formData = new FormData();
          formData.append('pin', sessionPin);
          formData.append('category', category);
          formData.append('title', title);
          formData.append('price', price);
          formData.append('description', description);
          if (fileInput.files[0]) {
            formData.append('photo', fileInput.files[0]);
          }

          const res = await fetch('/api/products', {
            method: 'POST',
            body: formData
          });

          btn.innerText = 'Menüye Ekle';
          btn.disabled = false;

          if (res.ok) {
            alert('Ürün eklendi!');
            document.getElementById('newTitle').value = '';
            document.getElementById('newPrice').value = '';
            document.getElementById('newDesc').value = '';
            fileInput.value = '';
            loadProducts();
          } else {
            const data = await res.json();
            alert(data.error || 'Hata oluştu');
          }
        }
      </script>
    </body>
    </html>
  `)
})

// 4. API Endpoints

app.post('/api/verify-pin', async (c) => {
  const { pin } = await c.req.json()
  if (!pin || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Geçersiz PIN' }, 401)
  }
  return c.json({ success: true })
})

app.get('/api/settings', async (c) => {
  const settingsRaw = await c.env.PHOTOS.get('site_settings')
  let settings = { logoShape: 'circle', hasCustomLogo: false, hasCustomBg: false, logoUrl: '', bgUrl: '', themeColors: null }
  if (settingsRaw) {
    try { settings = { ...settings, ...JSON.parse(settingsRaw) } } catch (e) {}
  }
  return c.json(settings)
})

app.post('/api/settings', async (c) => {
  const body = await c.req.parseBody()
  const pin = (body['pin'] as string)?.trim()
  const logoShape = (body['logoShape'] as string) || 'circle'
  const themeColorsRaw = body['themeColors'] as string | undefined
  const logoFile = body['logo'] as File | undefined
  const bgFile = body['bg'] as File | undefined

  if (!pin || pin.length !== 6 || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Geçersiz PIN' }, 401)
  }

  const settingsRaw = await c.env.PHOTOS.get('site_settings')
  let settings: any = { logoShape: 'circle', hasCustomLogo: false, hasCustomBg: false, logoUrl: '', bgUrl: '', themeColors: null }
  if (settingsRaw) {
    try { settings = { ...settings, ...JSON.parse(settingsRaw) } } catch (e) {}
  }

  settings.logoShape = logoShape

  if (themeColorsRaw) {
    try { settings.themeColors = JSON.parse(themeColorsRaw) } catch (e) {}
  }

  if (logoFile && logoFile.size > 0) {
    const logoKey = 'site_custom_logo.jpg'
    await c.env.PHOTOS.put(logoKey, await logoFile.arrayBuffer())
    settings.hasCustomLogo = true
    settings.logoUrl = '/img/' + logoKey + '?t=' + Date.now()
  }

  if (bgFile && bgFile.size > 0) {
    const bgKey = 'site_custom_bg.jpg'
    await c.env.PHOTOS.put(bgKey, await bgFile.arrayBuffer())
    settings.hasCustomBg = true
    settings.bgUrl = '/img/' + bgKey + '?t=' + Date.now()
  }

  await c.env.PHOTOS.put('site_settings', JSON.stringify(settings))
  return c.json({ success: true, settings })
})

app.post('/api/settings/reset', async (c) => {
  const { pin, type } = await c.req.json()

  if (!pin || pin.length !== 6 || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Geçersiz PIN' }, 401)
  }

  const settingsRaw = await c.env.PHOTOS.get('site_settings')
  let settings: any = { logoShape: 'circle', hasCustomLogo: false, hasCustomBg: false, logoUrl: '', bgUrl: '', themeColors: null }
  if (settingsRaw) {
    try { settings = { ...settings, ...JSON.parse(settingsRaw) } } catch (e) {}
  }

  if (type === 'logo') {
    settings.hasCustomLogo = false
    settings.logoUrl = ''
    try { await c.env.PHOTOS.delete('site_custom_logo.jpg') } catch (e) {}
  } else if (type === 'bg') {
    settings.hasCustomBg = false
    settings.bgUrl = ''
    settings.themeColors = null
    try { await c.env.PHOTOS.delete('site_custom_bg.jpg') } catch (e) {}
  }

  await c.env.PHOTOS.put('site_settings', JSON.stringify(settings))
  return c.json({ success: true, settings })
})

app.get('/api/products', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM products ORDER BY display_order ASC, id DESC'
  ).all()
  return c.json(results)
})

app.post('/api/products/:id/move', async (c) => {
  const id = parseInt(c.req.param('id'))
  const { pin, targetId } = await c.req.json()

  if (!pin || pin.length !== 6 || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Yetkisiz işlem' }, 401)
  }

  const item1: any = await c.env.DB.prepare('SELECT id, display_order FROM products WHERE id = ?').bind(id).first()
  const item2: any = await c.env.DB.prepare('SELECT id, display_order FROM products WHERE id = ?').bind(targetId).first()

  if (!item1 || !item2) return c.json({ error: 'Ürün bulunamadı' }, 404)

  let order1 = item2.display_order
  let order2 = item1.display_order

  if (order1 === order2) {
    order1 = item1.id
    order2 = item2.id
  }

  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE products SET display_order = ? WHERE id = ?').bind(order1, item1.id),
    c.env.DB.prepare('UPDATE products SET display_order = ? WHERE id = ?').bind(order2, item2.id)
  ])

  return c.json({ success: true })
})

app.put('/api/products/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.parseBody()
  const pin = (body['pin'] as string)?.trim()
  const title = (body['title'] as string)?.trim()
  const category = (body['category'] as string) || 'waffle'
  const price = parseFloat(body['price'] as string)
  const description = (body['description'] as string) || ''
  const photo = body['photo'] as File | undefined

  if (!pin || pin.length !== 6 || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Geçersiz PIN' }, 401)
  }

  if (photo && photo.size > 0) {
    const current: any = await c.env.DB.prepare('SELECT image_url FROM products WHERE id = ?').bind(id).first()
    if (current?.image_url?.startsWith('/img/')) {
      try { await c.env.PHOTOS.delete(current.image_url.replace('/img/', '')) } catch (e) {}
    }

    const imageKey = 'img_' + Date.now() + '.jpg'
    await c.env.PHOTOS.put(imageKey, await photo.arrayBuffer())
    const newImageUrl = '/img/' + imageKey

    await c.env.DB.prepare('UPDATE products SET title = ?, category = ?, price = ?, description = ?, image_url = ? WHERE id = ?')
      .bind(title, category, price, description, newImageUrl, id)
      .run()
  } else {
    await c.env.DB.prepare('UPDATE products SET title = ?, category = ?, price = ?, description = ? WHERE id = ?')
      .bind(title, category, price, description, id)
      .run()
  }

  return c.json({ success: true })
})

app.delete('/api/products/:id', async (c) => {
  const id = c.req.param('id')
  const { pin } = await c.req.json()

  if (!pin || pin.length !== 6 || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Geçersiz PIN' }, 401)
  }

  const product: any = await c.env.DB.prepare('SELECT image_url FROM products WHERE id = ?').bind(id).first()
  if (product?.image_url?.startsWith('/img/')) {
    try { await c.env.PHOTOS.delete(product.image_url.replace('/img/', '')) } catch (e) {}
  }

  await c.env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
  return c.json({ success: true })
})

app.post('/api/products', async (c) => {
  const body = await c.req.parseBody()
  const pin = (body['pin'] as string)?.trim()
  const category = (body['category'] as string) || 'waffle'
  const title = (body['title'] as string)?.trim()
  const price = parseFloat(body['price'] as string)
  const description = (body['description'] as string) || ''
  const photo = body['photo'] as File | undefined

  if (!pin || pin.length !== 6 || pin !== c.env.ADMIN_PIN) {
    return c.json({ error: 'Geçersiz PIN' }, 401)
  }

  let imageUrl = ''
  if (photo && photo.size > 0) {
    const imageKey = 'img_' + Date.now() + '.jpg'
    await c.env.PHOTOS.put(imageKey, await photo.arrayBuffer())
    imageUrl = '/img/' + imageKey
  }

  const minOrderRow: any = await c.env.DB.prepare('SELECT MIN(display_order) as min_ord FROM products').first()
  const nextOrder = (minOrderRow?.min_ord ?? 0) - 1

  await c.env.DB.prepare(
    'INSERT INTO products (title, price, description, image_url, category, display_order) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(title, price, description, imageUrl, category, nextOrder).run()

  return c.json({ success: true })
})

export default app