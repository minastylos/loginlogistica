/**
 * Script para combinar imagens JPG em PDF
 * Requer: npm install pdf-lib
 *
 * Uso: node create-pdf.js
 */

const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

const slides = [
  'slide-01-capa.jpg',
  'slide-02-principio-mae.jpg',
  'slide-03-traducao-pratica.jpg',
  'slide-04-pilares-intro.jpg',
  'slide-05-topo-titulo.jpg',
  'slide-06-topo-objetivo.jpg',
  'slide-07-topo-pilares.jpg',
  'slide-07b-topo-copy.jpg',
  'slide-08-meio-titulo.jpg',
  'slide-09-meio-estrutura.jpg',
  'slide-10-personas.jpg',
  'slide-10b-meio-copy.jpg',
  'slide-11-fundo-titulo.jpg',
  'slide-12-fundo-pilares.jpg',
  'slide-13-fundo-resultado.jpg',
  'slide-13b-fundo-copy.jpg',
  'slide-14-resumo-pilares.jpg',
  'slide-15-visao-geral-funis.jpg',
  'slide-15b-funil1-capa.jpg',
  'slide-16-funil1-demanda-pronta.jpg',
  'slide-17-google-ads-estrutura.jpg',
  'slide-18-funil2-meta-intro.jpg',
  'slide-19-meta-estrutura.jpg',
  'slide-20-conversao-dados.jpg',
  'slide-21-conexao-funis.jpg',
  'slide-22-resumo-mental.jpg',
  'slide-23-porque-arquitetura.jpg',
  'slide-24-encerramento.jpg'
];

async function createPDF() {
  console.log('Criando PDF...\n');

  const exportDir = path.join(__dirname, 'export');
  const pdfDoc = await PDFDocument.create();

  // Dimensoes do slide: 1920x1080 (16:9)
  const pageWidth = 1920;
  const pageHeight = 1080;

  for (let i = 0; i < slides.length; i++) {
    const slideFile = slides[i];
    const slidePath = path.join(exportDir, slideFile);

    console.log(`[${i + 1}/${slides.length}] Adicionando ${slideFile}...`);

    try {
      const imageBytes = fs.readFileSync(slidePath);
      const image = await pdfDoc.embedJpg(imageBytes);

      // Criar pagina com dimensoes do slide
      const page = pdfDoc.addPage([pageWidth, pageHeight]);

      // Desenhar imagem preenchendo toda a pagina
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: pageWidth,
        height: pageHeight
      });

    } catch (error) {
      console.error(`   Erro: ${error.message}`);
    }
  }

  // Salvar PDF
  const pdfBytes = await pdfDoc.save();
  const outputPath = path.join(__dirname, 'Trik-LogIn-Plano-Trafego-Pago.pdf');
  fs.writeFileSync(outputPath, pdfBytes);

  console.log('\n-----------------------------------');
  console.log('PDF criado com sucesso!');
  console.log(`Arquivo: ${outputPath}`);
  console.log(`${slides.length} slides incluidos`);
  console.log('-----------------------------------');
}

createPDF().catch(console.error);
