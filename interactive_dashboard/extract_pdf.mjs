
import fs from 'fs';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';

const pdfPath = './ASIP-PAPER.pdf';

async function extractText() {
    try {
        const data = new Uint8Array(fs.readFileSync(pdfPath));
        const pdf = await pdfjsLib.getDocument({ data }).promise;
        console.log(`PDF Loaded. Pages: ${pdf.numPages}`);

        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + "\n";
        }

        console.log("\n--- EXTRACTED TEXT START ---");
        console.log(fullText);
        console.log("--- EXTRACTED TEXT END ---");

        // Find definition of 'digital asset'
        // Regex to capture "digital asset is..." or "digital assets are..."
        // Simple search first
        console.log("\n--- SEARCH RESULTS ---");
        const sentences = fullText.split(/[.!?]+/).map(s => s.trim()).filter(s => s.toLowerCase().includes('digital asset'));
        sentences.forEach(s => console.log(`SENTENCE: ${s}`));

    } catch (e) {
        console.error("Error reading PDF:", e);
    }
}

extractText();
