const QRCode = require('qrcode');

/**
 * Generates a QR code and returns it as a Base64 encoded Data URL.
 * @param {string} text The text or URL to encode in the QR code.
 * @returns {Promise<string>} A promise that resolves with the Data URL string.
 */
const generateQrCodeDataUrl = async (text) => {
    try {
        const opts = {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            quality: 0.9,
            margin: 1,
            color: {
                dark: "#000000",
                light: "#FFFFFF"
            }
        };
        return await QRCode.toDataURL(text, opts);
    } catch (err) {
        console.error('Failed to generate QR code', err);
        throw err;
    }
};

module.exports = {
    generateQrCodeDataUrl,
};