import { Router } from "express"
import { registarUser } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { loginUser, logoutUser, refreshaccessToken } from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router();

router.route("/register").post(
    upload.fields([
        {
            name:"avatar",
            maxCount: 1
        },
        {
            name:"coverImage",
            maxCount: 1
        }
    ]),
    registarUser
)

router.route("/login").post(loginUser)

//secure route
router.route("/logout").post(verifyJWT,logoutUser)
router.route("/refresh-token").post(refreshaccessToken)

export default router