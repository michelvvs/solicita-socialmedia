import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';

const STUDIO_PROJECT_FILE = path.resolve(__dirname, 'data/studio-project.json');
const USED_PHOTOS_FILE = path.resolve(__dirname, 'data/used-photos.json');
const GENERATED_PHOTOS_DIR = path.resolve(__dirname, 'public/assets/photography/generated');
const EXPORTS_DIR = path.resolve(__dirname, 'exports');

const FORMAT_DIMENSIONS: Record<string, { width: number; height: number }> = {
  'instagram-feed': { width: 1080, height: 1350 },
  'instagram-carousel': { width: 1080, height: 1350 },
  'linkedin-card': { width: 1200, height: 1200 },
  'linkedin-pdf': { width: 1080, height: 1350 },
  'instagram-stories': { width: 1080, height: 1920 },
};

function sanitizeFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'solicita-peca'
  );
}

/**
 * Plugin Vite local com duas responsabilidades:
 * 1) /api/approvals -> Persistência das aprovações em data/approvals.json
 * 2) /api/render    -> Renderização headless pixel-perfect via Playwright (JPG, PNG, ZIP, PDF)
 */
function solicitaLocalApiPlugin(): Plugin {
  let browserPromise: Promise<import('playwright').Browser> | null = null;

  async function getBrowser() {
    if (!browserPromise) {
      browserPromise = (async () => {
        const { chromium } = await import('playwright');
        return chromium.launch({
          headless: true,
          args: ['--font-render-hinting=none', '--disable-gpu-sandbox'],
        });
      })();
    }
    return browserPromise;
  }

  return {
    name: 'solicita-local-api',
    configureServer(server) {
      server.httpServer?.once('close', () => {
        if (browserPromise) {
          browserPromise.then((b) => b.close()).catch(() => {});
          browserPromise = null;
        }
      });

      // 1) Sincronização ao vivo do projeto do Estúdio (data/studio-project.json)
      server.middlewares.use('/api/studio-project', (req, res, next) => {
        if (req.method === 'GET') {
          try {
            if (!fs.existsSync(STUDIO_PROJECT_FILE)) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ exists: false, mtimeMs: 0, project: null }));
              return;
            }
            const stat = fs.statSync(STUDIO_PROJECT_FILE);
            const raw = fs.readFileSync(STUDIO_PROJECT_FILE, 'utf-8');
            const project = JSON.parse(raw);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ exists: true, mtimeMs: stat.mtimeMs, project }));
          } catch (error) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Falha ao ler data/studio-project.json', details: String(error) }));
          }
          return;
        }

        if (req.method === 'PUT' || req.method === 'POST') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            try {
              const body = Buffer.concat(chunks).toString('utf-8');
              const parsed = JSON.parse(body);
              fs.mkdirSync(path.dirname(STUDIO_PROJECT_FILE), { recursive: true });
              fs.writeFileSync(STUDIO_PROJECT_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
              const stat = fs.statSync(STUDIO_PROJECT_FILE);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ saved: true, mtimeMs: stat.mtimeMs, file: 'data/studio-project.json' }));
            } catch (error) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'Payload JSON inválido', details: String(error) }));
            }
          });
          return;
        }

        next();
      });

      // 2) Status do motor de renderização e IA local
      server.middlewares.use('/api/render-status', (_req, res) => {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            ready: true,
            engine: 'playwright-chromium',
            aiArtDirectorConfigured: Boolean(process.env.GEMINI_API_KEY),
          })
        );
      });

      // 2.5) Diretor de Arte com IA (usa GEMINI_API_KEY se configurada no ambiente/.env)
      server.middlewares.use('/api/art-direct', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
              res.statusCode = 501;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(
                JSON.stringify({
                  configured: false,
                  error: 'GEMINI_API_KEY não configurada no ambiente local.',
                })
              );
              return;
            }

            const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              briefing: string;
              feedback?: string;
              forcedFormat?: string;
              currentProject?: unknown;
            };

            const systemPrompt = `Você é Diretor de Arte Editorial Sênior da marca Solicita (solicita.net) e do produto SOL (agente licitatório para empresas que atuam em licitações públicas).
Referência de excelência: marcas B2B maduras com grande variedade de composições mantendo identidade coesa (como PureAir Gases, Solusys e Simpress), mas com sobriedade financeira/editorial.
Tom: sério, editorial, humano e confiável — ZERO cara de "arte feita por IA", ZERO emojis, ZERO exclamações apelativas.

Paleta permitida: surfaces "alabaster" (#F6F5F1), "white" (#FFFFFF), "indigo" (#29235C); accents "amber" (#D97706) ou "burnt-orange" (#EA580C).
REGRA DE FOTOGRAFIAS (FOT-04 — ZERO REPETIÇÃO):
- Nunca repita a mesma foto entre lâminas ou entre posts diferentes.
- Para cada lâmina fotográfica, prefira gerar imagem inédita contextual (via /api/generate-photo) mantendo luz natural lateral difusa, Warm Alabaster, madeira nobre, papel/linho e desaturação sutil, refletindo exatamente o contexto do texto.
- Se não houver foto inédita gerada ainda, prefira layouts tipográficos/comparativos/matrizes ou deixe um campo "photoPrompt" descritivo no padrão Solicita.

9 Arquiteturas de layout disponíveis (NUNCA repita o mesmo layout em lâminas seguidas):
- CAPAS DE ALTO IMPACTO (use OBRIGATORIAMENTE no Slide 1 de carrosséis e em posts únicos chamativos — TÍTULO GIGANTE com 6 a 11 palavras, body vazio "" ou no máximo 1 linha curtíssima!):
  1. "hero-photo-bleed" (foto sangrada 100% + gradação Midnight Indigo + título gigante 94px + floatingBadge curto)
  2. "hero-impact" (tipografia monumental 100px + floatingBadge + filete de acento, fundo Indigo ou Alabaster)
  3. "hero-split-asymmetric" (foto recortada com moldura deslocada + floatingBadge cruzando a borda da foto + título 78px)
- MIOLO & CONTEÚDO:
  4. "split-two-column" (comparativo contrastivo: compareLeftLabel/Title/Body vs compareRightLabel/Title/Body)
  5. "data-matrix" (grade modular 2x2: matrixItems com 4 objetos {num, title, detail})
  6. "split-photo-top" (foto superior com floatingBadge cruzando a borda inferior + tese embaixo)
  7. "big-quote" (manifesto monumental com filete lateral + quoteAttribution — excelente para fechamento)
  8. "sol-intelligence" (ficha técnica com dataWidget "metric" ou "sol-finding" ou "checklist")
  9. "editorial-cover" (tese clássica com verticalAlign "top"|"center"|"bottom")

Acabamento gráfico anti-IA (use com senso estético — no máximo 1 texture + 1 overlay/graphic por lâmina, sem sobrecarregar):
- Regra de Assinatura/Rodapé (LIMPO E CENTRALIZADO — sem rodapé complexo):
  * Primeira página (Slide 1): logoVariant: "symbol-center" (apenas o S oficial centralizado).
  * Lâminas intermediárias: logoVariant: "none" (limpo, sem rodapé pesado).
  * Última página (ou peça única): logoVariant: "wordmark-center" (logotipo completo oficial centralizado).
- Estilo dos Cards (cardStyle — NUNCA retângulo comum com borda grossa lateral/superior e NUNCA contorno degradê laranja/colorido):
  * "asymmetric-radius" (cantos assimétricos 42px/10px + hairline monocromática quase invisível)
  * "tonal-layered" (canto ancorado 32px/6px + contraste tonal limpo sem borda aparente)
  * "frosted-glass" (vidro fosco translúcido neutro com brilho de luz)
  * "sculpted-trapezoid" (trapezóide suave com cantos arredondados e contorno hairline neutro)
- texture: "paper-grain" (grão orgânico de papel/filme — ótimo em capas e quotes), "architectural-grid" (grade fina 60px — ótimo em comparativos e dados), "diagonal-hatch" (hachura editorial lateral — ótimo em fichas/fotos), ou "none".
- overlay: "monogram-watermark" (S oficial gigante em 5% opacidade — ótimo em hero-impact e big-quote), "registration-marks" (cantoneiras + cruzes técnicas — ótimo em data-matrix e capas limpas), "offset-frame" (moldura deslocada em fotos/cards), "vertical-ticker" (micro-faixa vertical na borda direita — ótimo em hero-photo-bleed), "split-rule" (eixo vertical + nó de acento + filete de continuidade à direita), ou "none".
- graphic: "none", "halftone" (Solicita editorial) ou "lowres" (SOL tech). Evite combinar graphic com overlay pesado.

Retorne APENAS um JSON válido no formato StudioProject:
{
  "title": "slug-do-arquivo",
  "format": "instagram-carousel" | "instagram-feed" | "linkedin-card" | "linkedin-pdf" | "instagram-stories",
  "caption": "Legenda pronta com hashtags",
  "artDirectionNote": "Resumo curto das escolhas de direção de arte, layouts e camadas gráficas",
  "slides": [ ...objetos StudioSlide completos... ]
}
Use *palavra* (entre asteriscos) para destacar 1 a 3 palavras em itálico editorial Newsreader no headline.`;

            const userPrompt = body.feedback
              ? `BRIEFING ORIGINAL:\n${body.briefing}\n\nPROJETO ATUAL:\n${JSON.stringify(body.currentProject ?? {})}\n\nFEEDBACK DE REFINAMENTO DO CLIENTE:\n${body.feedback}\n\nRefaça a direção de arte, componentes, textos e posições atendendo ao feedback.`
              : `BRIEFING:\n${body.briefing}\n\n${body.forcedFormat ? `FORMATO OBRIGATÓRIO: ${body.forcedFormat}` : 'Decida o melhor formato (Carrossel, Feed, LinkedIn ou Stories) com base na densidade do briefing.'}\nRepense textos, ritmo visual, escolha diferentes layouts entre as lâminas e retorne o JSON StudioProject.`;

            const apiResp = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  system_instruction: { parts: [{ text: systemPrompt }] },
                  contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
                  generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
                }),
              }
            );

            if (!apiResp.ok) {
              const errText = await apiResp.text();
              throw new Error(`Gemini API HTTP ${apiResp.status}: ${errText.slice(0, 240)}`);
            }

            const geminiJson = (await apiResp.json()) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
            const text = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            const project = JSON.parse(text);

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ configured: true, project }));
          } catch (error) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: 'Falha no Diretor de Arte IA',
                details: error instanceof Error ? error.message : String(error),
              })
            );
          }
        });
      });

      // 2.6) Registro de fotos já utilizadas + lista de fotos inéditas geradas
      server.middlewares.use('/api/used-photos', (req, res, next) => {
        const readRegistry = () => {
          try {
            if (!fs.existsSync(USED_PHOTOS_FILE)) return { usedPhotos: [] as Array<{ url: string; postTitle: string; usedAt: string }> };
            return JSON.parse(fs.readFileSync(USED_PHOTOS_FILE, 'utf-8')) as {
              usedPhotos: Array<{ url: string; postTitle: string; usedAt: string }>;
            };
          } catch {
            return { usedPhotos: [] };
          }
        };

        const listGenerated = () => {
          try {
            if (!fs.existsSync(GENERATED_PHOTOS_DIR)) return [];
            return fs
              .readdirSync(GENERATED_PHOTOS_DIR)
              .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
              .sort()
              .reverse()
              .map((file) => ({
                id: file,
                label: file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 28),
                url: `/assets/photography/generated/${file}`,
              }));
          } catch {
            return [];
          }
        };

        if (req.method === 'GET') {
          const reg = readRegistry();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ usedPhotos: reg.usedPhotos, generatedPhotos: listGenerated() }));
          return;
        }

        if (req.method === 'POST') {
          const chunks: Buffer[] = [];
          req.on('data', (c: Buffer) => chunks.push(c));
          req.on('end', () => {
            try {
              const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
                urls?: string[];
                postTitle?: string;
              };
              const reg = readRegistry();
              const now = new Date().toISOString();
              for (const url of body.urls ?? []) {
                if (!url) continue;
                const exists = reg.usedPhotos.some((u) => u.url === url && u.postTitle === (body.postTitle ?? ''));
                if (!exists) {
                  reg.usedPhotos.push({ url, postTitle: body.postTitle || 'post-sem-titulo', usedAt: now });
                }
              }
              fs.mkdirSync(path.dirname(USED_PHOTOS_FILE), { recursive: true });
              fs.writeFileSync(USED_PHOTOS_FILE, JSON.stringify(reg, null, 2), 'utf-8');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ saved: true, usedPhotos: reg.usedPhotos }));
            } catch (err) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
          return;
        }

        next();
      });

      // 2.7) Geração de imagem inédita e contextual no DNA estético Solicita (via GEMINI_API_KEY)
      server.middlewares.use('/api/generate-photo', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => chunks.push(c));
        req.on('end', async () => {
          try {
            const apiKey = process.env.GEMINI_API_KEY;
            const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              prompt: string;
              slug?: string;
            };

            if (!apiKey) {
              res.statusCode = 501;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(
                JSON.stringify({
                  configured: false,
                  prompt: body.prompt,
                  error:
                    'GEMINI_API_KEY não configurada. Configure GEMINI_API_KEY para gerar fotos automáticas no botão ou peça no chat para gerar a foto inédita.',
                })
              );
              return;
            }

            const genResp = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  instances: [{ prompt: body.prompt }],
                  parameters: { sampleCount: 1, aspectRatio: '16:9' },
                }),
              }
            );

            if (!genResp.ok) {
              const errText = await genResp.text();
              throw new Error(`Imagen API HTTP ${genResp.status}: ${errText.slice(0, 240)}`);
            }

            const genJson = (await genResp.json()) as {
              predictions?: Array<{ bytesBase64Encoded?: string; mimeType?: string }>;
            };
            const b64 = genJson.predictions?.[0]?.bytesBase64Encoded;
            if (!b64) {
              throw new Error('A API não retornou bytes de imagem.');
            }

            const ext = genJson.predictions?.[0]?.mimeType?.includes('jpeg') ? 'jpg' : 'png';
            const filename = `${sanitizeFilename(body.slug || 'solicita-cena')}-${Date.now().toString(36)}.${ext}`;
            fs.mkdirSync(GENERATED_PHOTOS_DIR, { recursive: true });
            fs.writeFileSync(path.join(GENERATED_PHOTOS_DIR, filename), Buffer.from(b64, 'base64'));

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                generated: true,
                url: `/assets/photography/generated/${filename}`,
                filename,
              })
            );
          } catch (error) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: 'Falha ao gerar fotografia contextual.',
                details: error instanceof Error ? error.message : String(error),
              })
            );
          }
        });
      });

      // 3) Renderização pixel-perfect em resolução nativa via Chromium headless
      server.middlewares.use('/api/render', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          let page: import('playwright').Page | null = null;
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              format: string;
              exportType: 'jpg' | 'png' | 'zip-jpg' | 'zip-png' | 'pdf';
              filenameBase: string;
              slides: unknown[];
              activeSlideIndex?: number;
            };

            const dims = FORMAT_DIMENSIONS[payload.format] ?? { width: 1080, height: 1350 };
            const slides = Array.isArray(payload.slides) ? payload.slides : [];
            if (slides.length === 0) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'Nenhuma lâmina fornecida para renderização.' }));
              return;
            }

            const addr = server.httpServer?.address() as AddressInfo | null;
            const port = addr?.port ?? 5173;
            const hostHeader = req.headers.host;
            const fallbackHost =
              addr && addr.address && addr.address !== '::' && addr.address !== '0.0.0.0'
                ? addr.family === 'IPv6'
                  ? `[${addr.address}]:${port}`
                  : `${addr.address}:${port}`
                : `localhost:${port}`;
            const renderUrl = `http://${hostHeader || fallbackHost}/?renderMode=studio`;

            const browser = await getBrowser();
            const context = await browser.newContext({
              viewport: { width: dims.width, height: dims.height },
              deviceScaleFactor: 1,
            });
            page = await context.newPage();

            await page.goto(renderUrl, { waitUntil: 'load', timeout: 30000 });
            await page.waitForFunction(() => Boolean((window as unknown as { __SOLICITA_RENDER_READY__?: boolean }).__SOLICITA_RENDER_READY__), {
              timeout: 15000,
            });

            const captureSlide = async (index: number, imageFormat: 'jpeg' | 'png'): Promise<Buffer> => {
              await page!.evaluate(
                (state) => {
                  const fn = (window as unknown as { __SOLICITA_SET_RENDER_STATE__?: (s: unknown) => void })
                    .__SOLICITA_SET_RENDER_STATE__;
                  fn?.(state);
                },
                {
                  format: payload.format,
                  slide: slides[index],
                  slideIndex: index,
                  totalSlides: slides.length,
                }
              );

              // Aguarda fontes web, imagens carregadas e dois frames de pintura
              await page!.evaluate(async () => {
                if (document.fonts && document.fonts.ready) {
                  await document.fonts.ready;
                }
                const imgs = Array.from(document.querySelectorAll('img'));
                await Promise.all(
                  imgs.map((img) =>
                    img.complete
                      ? Promise.resolve()
                      : new Promise<void>((resolve) => {
                          img.onload = () => resolve();
                          img.onerror = () => resolve();
                        })
                  )
                );
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              });

              const artboard = page!.locator('[data-artboard-root="true"]');
              const buffer = await artboard.screenshot({
                type: imageFormat,
                ...(imageFormat === 'jpeg' ? { quality: 95 } : {}),
              });
              return Buffer.from(buffer);
            };

            const safeBase = sanitizeFilename(payload.filenameBase || 'solicita-midia');
            const activeIndex = Math.min(
              Math.max(payload.activeSlideIndex ?? 0, 0),
              slides.length - 1
            );

            let outBuffer: Buffer;
            let contentType: string;
            let downloadFilename: string;

            if (payload.exportType === 'jpg' || payload.exportType === 'png') {
              const fmt = payload.exportType === 'jpg' ? 'jpeg' : 'png';
              outBuffer = await captureSlide(activeIndex, fmt);
              contentType = fmt === 'jpeg' ? 'image/jpeg' : 'image/png';
              const slideSuffix = slides.length > 1 ? `-lamina-${String(activeIndex + 1).padStart(2, '0')}` : '';
              downloadFilename = `${safeBase}${slideSuffix}.${payload.exportType}`;
            } else if (payload.exportType === 'zip-jpg' || payload.exportType === 'zip-png') {
              const ext = payload.exportType === 'zip-jpg' ? 'jpg' : 'png';
              const fmt = ext === 'jpg' ? 'jpeg' : 'png';
              const zip = new JSZip();
              for (let i = 0; i < slides.length; i++) {
                const buf = await captureSlide(i, fmt);
                zip.file(`${String(i + 1).padStart(2, '0')}-${safeBase}.${ext}`, buf);
              }
              outBuffer = Buffer.from(await zip.generateAsync({ type: 'nodebuffer' }));
              contentType = 'application/zip';
              downloadFilename = `${safeBase}-${ext}s.zip`;
            } else {
              // PDF multipágina (ideal para Carrossel / Documento LinkedIn)
              const pdfDoc = await PDFDocument.create();
              for (let i = 0; i < slides.length; i++) {
                const pngBuf = await captureSlide(i, 'png');
                const embeddedPng = await pdfDoc.embedPng(pngBuf);
                const pdfPage = pdfDoc.addPage([dims.width, dims.height]);
                pdfPage.drawImage(embeddedPng, {
                  x: 0,
                  y: 0,
                  width: dims.width,
                  height: dims.height,
                });
              }
              outBuffer = Buffer.from(await pdfDoc.save());
              contentType = 'application/pdf';
              downloadFilename = `${safeBase}.pdf`;
            }

            await context.close();

            // Também salva uma cópia em exports/ e registra as fotos usadas em data/used-photos.json
            try {
              fs.mkdirSync(EXPORTS_DIR, { recursive: true });
              fs.writeFileSync(path.join(EXPORTS_DIR, downloadFilename), outBuffer);

              const usedUrls = (slides as Array<{ photoUrl?: string; photoLayout?: string }>)
                .filter((s) => s.photoUrl && s.photoLayout !== 'none' && s.photoUrl.startsWith('/assets/'))
                .map((s) => s.photoUrl as string);
              if (usedUrls.length > 0) {
                const reg = fs.existsSync(USED_PHOTOS_FILE)
                  ? (JSON.parse(fs.readFileSync(USED_PHOTOS_FILE, 'utf-8')) as {
                      usedPhotos: Array<{ url: string; postTitle: string; usedAt: string }>;
                    })
                  : { usedPhotos: [] };
                const now = new Date().toISOString();
                for (const u of usedUrls) {
                  if (!reg.usedPhotos.some((item) => item.url === u && item.postTitle === safeBase)) {
                    reg.usedPhotos.push({ url: u, postTitle: safeBase, usedAt: now });
                  }
                }
                fs.mkdirSync(path.dirname(USED_PHOTOS_FILE), { recursive: true });
                fs.writeFileSync(USED_PHOTOS_FILE, JSON.stringify(reg, null, 2), 'utf-8');
              }
            } catch {
              // Não bloqueia download caso disco esteja restrito
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', contentType);
            res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
            res.setHeader('X-Solicita-Saved-Path', `exports/${downloadFilename}`);
            res.end(outBuffer);
          } catch (error) {
            if (page) {
              try {
                await page.context().close();
              } catch {
                // ignore
              }
            }
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: 'Falha ao renderizar mídia via Playwright.',
                details: error instanceof Error ? error.message : String(error),
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), solicitaLocalApiPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
