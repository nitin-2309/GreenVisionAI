// import express from "express";
// import upload from "../middlewares/multer.js";
const express = require("express");
const upload = require("../middleware/multer.js");
const {verifyToken} = require("../middleware/authMiddleware.js");
const {
  analyzeImageController,
} = require("../controllers/visionController.js");
const router = express.Router();
router.post("/analyze", verifyToken, upload.single("image"), analyzeImageController);
module.exports = router;
