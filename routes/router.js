const { Router } = require("express");
const router = Router();
const controller = require("../controllers/controller");

router.get("/", controller.indexGet);
router.get("/signup", controller.signUpGet);
router.post("/signup", controller.signUpPost);
router.get("/login", controller.loginGet);
router.post("/login", controller.loginPost);
router.get("/new", controller.newGet);
router.post("/new", controller.newPost);
router.get("/logout", controller.logoutGet);
router.get("/join", controller.joinGet);
router.post("/join", controller.joinPost);
router.get("/admin", controller.adminGet);
router.post("/admin", controller.adminPost);
router.post("/delete", controller.deletePost);

module.exports = router;