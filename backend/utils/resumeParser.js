const { PDFParse } = require("pdf-parse");

const extractResumeText = async (buffer, options = {}) => {
    if (!Buffer.isBuffer(buffer)) throw new TypeError("PDF data must be a buffer");
    const parser = new PDFParse({ data: buffer });
    try {
        const result = await parser.getText(options);
        return result.text.trim();
    } finally {
        await parser.destroy();
    }
};

module.exports = extractResumeText;
