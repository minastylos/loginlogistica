/**
 * Script para exportar slides HTML como imagens JPG
 * Requer: npm install puppeteer
 *
 * Uso: node export-slides.js
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const slides = [
  'slide-01-capa.html',
  'slide-02-principio-mae.html',
  'slide-03-traducao-pratica.html',
  'slide-04-pilares-intro.html',
  'slide-05-topo-titulo.html',
  'slide-06-topo-objetivo.html',
  'slide-07-topo-pilares.html',
  'slide-07b-topo-copy.html',
  'slide-08-meio-titulo.html',
  'slide-09-meio-estrutura.html',
  'slide-10-personas.html',
  'slide-10b-meio-copy.html',
  'slide-11-fundo-titulo.html',
  'slide-12-fundo-pilares.html',
  'slide-13-fundo-resultado.html',
  'slide-13b-fundo-copy.html',
  'slide-14-resumo-pilares.html',
  'slide-15-visao-geral-funis.html',
  'slide-15b-funil1-capa.html',
  'slide-16-funil1-demanda-pronta.html',
  'slide-17-google-ads-estrutura.html',
  'slide-18-funil2-meta-intro.html',
  'slide-19-meta-estrutura.html',
  'slide-20-conversao-dados.html',
  'slide-21-conexao-funis.html',
  'slide-22-resumo-mental.html',
  'slide-23-porque-arquitetura.html',
  'slide-24-encerramento.html'
];

async function exportSlides() {
  console.log('Iniciando exportacao de slides...\n');

  // Criar pasta de output
  const outputDir = path.join(__dirname, 'export');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Configurar viewport para 1920x1080 exatos
  await page.setViewport({
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1 // 1x para dimensao exata 1920x1080
  });

  for (let i = 0; i < slides.length; i++) {
    const slideFile = slides[i];
    const slidePath = path.join(__dirname, slideFile);

    // Gerar nome do arquivo de saida baseado no nome do slide
    const baseName = slideFile.replace('.html', '');
    const outputPath = path.join(outputDir, `${baseName}.jpg`);

    console.log(`[${i + 1}/${slides.length}] Exportando ${slideFile}...`);

    try {
      // Navegar para o arquivo local
      await page.goto(`file://${slidePath}`, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });

      // Aguardar fonts carregarem
      await page.evaluate(() => document.fonts.ready);

      // Aguardar um pouco mais para garantir renderizacao
      await new Promise(resolve => setTimeout(resolve, 500));

      // Capturar screenshot
      await page.screenshot({
        path: outputPath,
        type: 'jpeg',
        quality: 95,
        clip: {
          x: 0,
          y: 0,
          width: 1920,
          height: 1080
        }
      });

      console.log(`   Salvo: ${outputPath}`);
    } catch (error) {
      console.error(`   Erro: ${error.message}`);
    }
  }

  await browser.close();

  console.log('\n-----------------------------------');
  console.log(`Exportacao concluida!`);
  console.log(`${slides.length} slides salvos em: ${outputDir}`);
  console.log('-----------------------------------');
}

exportSlides().catch(console.error);
