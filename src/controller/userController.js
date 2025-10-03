import User from '../model/User.js';
import sendEmail from '../utils/sendEmail.js';

export const createUser = async (req, res) => {
    try {
        const { name, email,password, role } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                status: "error",
                message: "User with this email already exists"
            });
        }
        
        const newUser = await User.create({ 
            name, 
            email,
            password :password || "password123", 
            role
        });
    
    await sendEmail({
        to: email,
        subject: "Welcome to Event Management System",
        text: `Hello ${name},\n\nYour account has been created successfully.\n\nYour login credentials are:\nEmail: ${email}\nPassword: ${password || "password123"}\n\nPlease change your password after logging in for the first time.\n\nThank you!`
    });

        return res.status(201).json({
            status: "success",
            message: "User created successfully",
            data: newUser
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
}


export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json({
            status: "success",
            message: "Users fetched successfully",
             users,
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
}

export const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        const user = await User.findByIdAndUpdate(id, { role }, { new: true });
        if (!user) {
            return res.status(404).json({
                status: "error",
                message: "User not found"
            });
        }
        return res.status(200).json({
            status: "success",
            message: "User role updated successfully",
            user,
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
}


export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({
                status: "error",
                message: "User not found"
            });
        }
        res.status(200).json({
            status: "success",
            message: "User deleted successfully",
            user,
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
}




