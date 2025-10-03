import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { getAllUsers, updateUserRole, deleteUser, createUser } from "../controller/userController.js";
import authorizeRole from "../middleware/roleMiddleware.js";


const userRoutes =  Router();

userRoutes.use(protect,authorizeRole('admin'));


userRoutes.post('/', createUser);
userRoutes.get('/', getAllUsers);


userRoutes.put('/:id/role', updateUserRole);
userRoutes.delete('/:id', deleteUser);


export default userRoutes;