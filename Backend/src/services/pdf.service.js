const { PDFParse } = require("pdf-parse")
const AppError = require("../utils/AppError")

/**
 * Extract the selectable text from a PDF file buffer.
 * Throws a friendly AppError for invalid, empty or scanned (image-only) PDFs.
 */
async function extractPdfText(buffer) {
    // Every real PDF starts with the bytes "%PDF".
    if (!buffer || buffer.subarray(0, 4).toString() !== "%PDF") {
        throw new AppError("This file is not a valid PDF.", 400)
    }

    const parser = new PDFParse({ data: new Uint8Array(buffer) })
    let text = ""
    try {
        const result = await parser.getText()
        text = (result.text || "").replace(/-- \d+ of \d+ --/g, " ").trim()
    } catch (err) {
        throw new AppError("Could not read this PDF. It may be corrupted or password-protected.", 422)
    } finally {
        if (typeof parser.destroy === "function") await parser.destroy().catch(() => { })
    }

    if (text.replace(/\s+/g, "").length < 30) {
        throw new AppError("No readable text was found in this PDF. Scanned/image-only resumes are not supported; please upload a text-based PDF.", 422)
    }

    return text
}

module.exports = { extractPdfText }
