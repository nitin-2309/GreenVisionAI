const fs = require("fs");

const unlinkIfExists = (filePath) => {
    if (!filePath) return;
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (err) {
        console.error("Temp file cleanup failed:", err.message);
    }
};

const cleanupTempFiles = (req) => {
    if (!req) return;
    if (req.file?.path) {
        unlinkIfExists(req.file.path);
    }
    if (req.files && typeof req.files === "object") {
        Object.values(req.files).forEach((fileList) => {
            if (Array.isArray(fileList)) {
                fileList.forEach((file) => unlinkIfExists(file?.path));
            }
        });
    }
};

module.exports = {cleanupTempFiles, unlinkIfExists};
