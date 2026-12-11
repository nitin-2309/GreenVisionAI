const express = require("express");
const { authorizeRoles } = require("../middleware/authorizeRole.js");
const router = express.Router();
const {
  createReport,
  analyzeReport,
  getAllReports,
  getReport,
  updateReport,
  deleteReport,
  getMyReports,
  sendEscalationReport,
} = require("../controllers/reportController.js");
const { verifyToken } = require("../middleware/authMiddleware.js");
const upload = require("../middleware/multer.js");

router.post(
  "/analyze",
  upload.fields([{ name: "image", maxCount: 1 }]),
  analyzeReport,
);
router.post(
  "/create-report",
  verifyToken,
  authorizeRoles("citizen"),
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  createReport,
);

router.get(
  "/get-reports",
  verifyToken,

  getAllReports,
);

router.get("/my-reports", verifyToken, getMyReports);
router.get(
  "/get-report/:id",
  verifyToken,
  authorizeRoles("citizen"),
  getReport,
);
router.patch(
  "/update-report/:id",
  (req, res, next) => {
    console.log("STEP 1: UPDATE ROUTE REACHED");
    next();
  },
  verifyToken,
  (req, res, next) => {
    console.log("STEP 2: TOKEN VERIFIED");
    console.log("USER:", req.user);
    next();
  },
  authorizeRoles("citizen"),
  (req, res, next) => {
    console.log("STEP 3: ROLE AUTHORIZED");
    next();
  },
  upload.single("image"),
  (req, res, next) => {
    console.log("STEP 4: MULTER COMPLETED");
    next();
  },
  updateReport,
);
router.delete(
  "/delete-report/:id",
  verifyToken,
  authorizeRoles("citizen"),
  deleteReport,
);
router.post("/:id/escalate-email", sendEscalationReport);
module.exports = router;
