
const fs = require('fs');
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');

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

        // Try to find the definition specifically
        const matches = fullText.match(/[^.!?]+digital asset[^.!?]+[.!?]+/gi);
        console.log("\n--- POTENTIAL DEFINITIONS ---");
        if (matches) {
            matches.forEach(m => console.log(`MATCH: ${m.trim()}`));
        } else {
            console.log("No sentences found containing 'digital asset'");
        }

    } catch (e) {
        console.error("Error reading PDF:", e);
    }
}

extractText();
