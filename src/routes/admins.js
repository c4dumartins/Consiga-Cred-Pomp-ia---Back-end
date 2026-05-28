const express         = require("express");
const adminController = require("../controllers/adminController");
const authMiddleware  = require("../middlewares/auth");

const router = express.Router();

router.use(authMiddleware); // todas as rotas abaixo exigem JWT

router.get("/",       adminController.getAll);
router.post("/",      adminController.create);
router.delete("/:id", adminController.remove);

module.exports = router;