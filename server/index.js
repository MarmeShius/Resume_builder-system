import express from 'express';
import PDFDocument from 'pdfkit';
import cors from 'cors';
import { pipeline } from 'stream';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));

function addSectionTitle(doc, title) {
  doc
    .fillColor('#333')
    .fontSize(16)
    .font('Helvetica-Bold')
    .text(title, { underline: true })
    .moveDown(0.5);
}

function addParagraph(doc, text) {
  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#444')
    .text(text, { lineGap: 2 })
    .moveDown(0.5);
}

function addTwoColumnLine(doc, left, right) {
  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const leftWidth = pageWidth * 0.65;
  const rightWidth = pageWidth * 0.35;

  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor('#111827')
    .text(left, { width: leftWidth, continued: true })
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#4b5563')
    .text(right, { width: rightWidth, align: 'right' });
}

function addSectionHeader(doc, title) {
  doc
    .fillColor('#2563eb')
    .font('Helvetica-Bold')
    .fontSize(12)
    .text(title.toUpperCase(), { lineGap: 4 });
  doc.moveDown(0.25);
}

app.post('/api/export', (req, res) => {
  const data = req.body;
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=resume.pdf');

  pipeline(doc, res, (error) => {
    if (error) {
      console.error('PDF stream error:', error);
      if (!res.headersSent) {
        res.status(500).send('PDF generation failed');
      } else {
        res.destroy(error);
      }
    }
  });

  const { personal, summary, skills, experience, education } = data;
  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  doc
    .fillColor('#162f67')
    .rect(doc.page.margins.left, doc.page.margins.top - 14, pageWidth, 6)
    .fill();

  doc
    .font('Helvetica-Bold')
    .fontSize(28)
    .fillColor('#111827')
    .text(personal.name || 'Your Name');

  const contactLines = [
    personal.email ? `📧 ${personal.email}` : '',
    personal.phone ? `📞 ${personal.phone}` : '',
    personal.location ? `📍 ${personal.location}` : ''
  ].filter(Boolean);

  if (contactLines.length) {
    doc
      .moveDown(0.3)
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#475569')
      .text(contactLines.join('   '), { lineGap: 5 });
  }

  if (summary) {
    doc
      .moveDown(0.4)
      .fillColor('#eff6ff')
      .roundedRect(doc.page.margins.left, doc.y, pageWidth, 70, 10)
      .fill();

    doc
      .fillColor('#111827')
      .font('Helvetica')
      .fontSize(10)
      .text(summary, doc.page.margins.left + 12, doc.y + 12, { width: pageWidth - 24, lineGap: 5 });

    doc.moveDown(4.4);
  }

  if (experience?.length) {
    addSectionHeader(doc, 'Experience');
    experience.forEach((item) => {
      addTwoColumnLine(doc, `${item.role || 'Role'} — ${item.company || 'Company'}`, item.dates || 'Dates');
      if (item.location) {
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#64748b')
          .text(item.location);
      }
      if (item.details) {
        const detailLines = item.details.split('\n').map((line) => line.trim()).filter(Boolean);
        detailLines.forEach((line) => {
          doc
            .font('Helvetica')
            .fontSize(10)
            .fillColor('#334155')
            .text(`• ${line}`, { indent: 12, lineGap: 2 });
        });
      }
      doc.moveDown(0.5);
    });
  }

  if (education?.length) {
    addSectionHeader(doc, 'Education');
    education.forEach((item) => {
      addTwoColumnLine(doc, `${item.school || 'School'} — ${item.degree || 'Degree'}`, item.dates || 'Dates');
      if (item.details) {
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#334155')
          .text(item.details, { lineGap: 2 });
      }
      doc.moveDown(0.5);
    });
  }

  if (skills?.length) {
    addSectionHeader(doc, 'Skills');
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#111827')
      .text(skills.filter(Boolean).join('  •  '), { lineGap: 4 });
  }

  doc.end();
});

app.get('/', (req, res) => {
  res.send('Maryam Shah backend is running');
});

app.listen(PORT, () => {
  console.log(`Resume export backend running on http://localhost:${PORT}`);
});
