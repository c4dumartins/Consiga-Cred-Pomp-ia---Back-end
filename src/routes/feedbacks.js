const express            = require("express");
const feedbackController = require("../controllers/feedbackController");
const authOptional       = require("../middlewares/authOptional");

const router = express.Router();

// Aqui ele procura exatamente os nomes exportados lá no controller
router.get("/",       feedbackController.getAllFeedback);
router.post("/",      feedbackController.createFeedback);
router.delete("/:id", authOptional, feedbackController.deleteFeedback);

module.exports = router;