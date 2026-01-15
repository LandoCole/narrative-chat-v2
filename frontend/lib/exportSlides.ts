'use client';

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import pptxgen from 'pptxgenjs';
import { Slide } from './slideTypes';

/**
 * Export slides to PDF
 */
export async function exportToPDF(
  slides: Slide[],
  slideElements: HTMLElement[],
  filename: string = 'presentation'
): Promise<void> {
  if (slides.length === 0 || slideElements.length === 0) {
    throw new Error('No slides to export');
  }

  // Get dimensions from first slide
  const firstSlide = slides[0];
  const aspectRatio = firstSlide.width / firstSlide.height;
  
  // Create PDF with appropriate orientation
  const orientation = aspectRatio > 1 ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [firstSlide.width, firstSlide.height],
  });

  for (let i = 0; i < slideElements.length; i++) {
    const element = slideElements[i];
    
    // Capture slide as canvas
    const canvas = await html2canvas(element, {
      scale: 2, // Higher quality
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });

    // Add page (except for first slide)
    if (i > 0) {
      pdf.addPage([firstSlide.width, firstSlide.height], orientation);
    }

    // Add image to PDF
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, firstSlide.width, firstSlide.height);
  }

  // Save PDF
  pdf.save(`${filename}.pdf`);
}

/**
 * Export slides to PowerPoint
 */
export async function exportToPowerPoint(
  slides: Slide[],
  slideElements: HTMLElement[],
  filename: string = 'presentation'
): Promise<void> {
  if (slides.length === 0 || slideElements.length === 0) {
    throw new Error('No slides to export');
  }

  // Create PowerPoint presentation
  const pptx = new pptxgen();
  
  // Set presentation properties
  pptx.author = 'Narrative AI';
  pptx.title = filename;
  pptx.subject = 'Generated Presentation';

  // Get dimensions from first slide
  const firstSlide = slides[0];
  
  // Set slide size based on aspect ratio
  if (firstSlide.aspectRatio === '16:9') {
    pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 5.625 });
  } else if (firstSlide.aspectRatio === '4:3') {
    pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 7.5 });
  } else if (firstSlide.aspectRatio === '1:1') {
    pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 10 });
  }
  pptx.layout = 'CUSTOM';

  for (let i = 0; i < slideElements.length; i++) {
    const element = slideElements[i];
    const slideData = slides[i];
    
    // Capture slide as canvas
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: slideData.theme.background || '#ffffff',
    });

    // Create PowerPoint slide
    const pptSlide = pptx.addSlide();
    
    // Set background color
    pptSlide.background = { color: slideData.theme.background?.replace('#', '') || 'FFFFFF' };

    // Add slide as image (full slide capture)
    const imgData = canvas.toDataURL('image/png');
    pptSlide.addImage({
      data: imgData,
      x: 0,
      y: 0,
      w: '100%',
      h: '100%',
    });
  }

  // Save PowerPoint file
  await pptx.writeFile({ fileName: `${filename}.pptx` });
}

/**
 * Export slides to HTML (for dashboard/web publishing)
 */
export async function exportToHTML(
  slides: Slide[],
  slideElements: HTMLElement[],
  filename: string = 'presentation'
): Promise<void> {
  if (slides.length === 0 || slideElements.length === 0) {
    throw new Error('No slides to export');
  }

  const firstSlide = slides[0];
  
  // Capture all slides as images
  const slideImages: string[] = [];
  for (const element of slideElements) {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });
    slideImages.push(canvas.toDataURL('image/png'));
  }

  // Generate HTML
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${filename}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #1a1a1a;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
    }
    .slide-container {
      max-width: ${firstSlide.width}px;
      width: 100%;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      border-radius: 8px;
      overflow: hidden;
    }
    .slide-container img {
      width: 100%;
      height: auto;
      display: block;
    }
    .slide-nav {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 10px;
      background: rgba(0,0,0,0.8);
      padding: 10px 20px;
      border-radius: 30px;
    }
    .slide-nav button {
      background: #3b82f6;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 20px;
      cursor: pointer;
      font-size: 14px;
    }
    .slide-nav button:hover {
      background: #2563eb;
    }
    .slide-nav span {
      color: white;
      display: flex;
      align-items: center;
      padding: 0 10px;
    }
    .presentation-mode .slide-container {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      max-width: 95vw;
      max-height: 95vh;
      margin: 0;
    }
    .presentation-mode .slide-container img {
      max-height: 95vh;
      width: auto;
      max-width: 95vw;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  ${slideImages.map((img, i) => `
    <div class="slide-container${i > 0 ? ' hidden' : ''}" data-slide="${i}">
      <img src="${img}" alt="Slide ${i + 1}" />
    </div>
  `).join('')}
  
  <div class="slide-nav">
    <button onclick="prevSlide()">← Previous</button>
    <span id="slideCounter">1 / ${slides.length}</span>
    <button onclick="nextSlide()">Next →</button>
    <button onclick="togglePresentation()">Present</button>
  </div>

  <script>
    let currentSlide = 0;
    const totalSlides = ${slides.length};
    
    function showSlide(index) {
      document.querySelectorAll('.slide-container').forEach((el, i) => {
        el.classList.toggle('hidden', i !== index);
      });
      document.getElementById('slideCounter').textContent = (index + 1) + ' / ' + totalSlides;
    }
    
    function nextSlide() {
      currentSlide = (currentSlide + 1) % totalSlides;
      showSlide(currentSlide);
    }
    
    function prevSlide() {
      currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
      showSlide(currentSlide);
    }
    
    function togglePresentation() {
      document.body.classList.toggle('presentation-mode');
    }
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') document.body.classList.remove('presentation-mode');
      if (e.key === 'f' || e.key === 'F') togglePresentation();
    });
  </script>
</body>
</html>
  `.trim();

  // Download HTML file
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export a single slide as PNG image
 */
export async function exportSlideAsImage(
  slideElement: HTMLElement,
  filename: string = 'slide'
): Promise<void> {
  const canvas = await html2canvas(slideElement, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
  });

  // Download as PNG
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
