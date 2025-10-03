import { Router } from "express";
import { event, eventDetails, eventRegister, getme, login, register } from "../controller/authController.js";
import { getAllUsers } from "../controller/userController.js";
import { protect } from "../middleware/authmiddleware.js";

const authRouter = Router();



authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me",protect, getme);
authRouter.get("/event", event);
authRouter.get("/event/:id",protect, event);
authRouter.post("/eventDatals", protect, eventDetails);
authRouter.post("/eventRegister", eventRegister);
authRouter.get("/users", getAllUsers);




export default authRouter;