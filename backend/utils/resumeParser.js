const { PDFParse } = require("pdf-parse");

const extractResumeText = async (buffer, options = {}) => {
    if (!Buffer.isBuffer(buffer)) throw new TypeError("PDF data must be a buffer");
    const parser = new PDFParse({ data: buffer });
    try {
        const { includeLinks, ...params } = options;
        const result = await parser.getText(params);
        if (includeLinks) {
            let links = [];
            try {
                const info = await parser.getInfo({ ...params, parsePageInfo: true });
                links = info.pages.flatMap(page => page.links || []).slice(0,150);
            } catch { /* Keep readable text even if annotation parsing fails. */ }
            return { text: result.text.trim(), links };
        }
        return result.text.trim();
    } finally {
        await parser.destroy();
    }
};

module.exports = extractResumeText;
