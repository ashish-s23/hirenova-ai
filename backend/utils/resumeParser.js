const { PDFParse } = require("pdf-parse");
const fs = require("fs");

const extractResumeText = async (filePath) => {

    const buffer = await fs.promises.readFile(filePath);

    const parser = new PDFParse({
        data: buffer
    });

    try {

        const result = await parser.getText();

        return result.text.trim();

    } finally {

        await parser.destroy();
    }
};

module.exports = extractResumeText;