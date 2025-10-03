import User from "../model/User.js";
import generateToken from "../utils/generateToken.js";

export const register = async(req, res) => {
 const {name, email, password, role} = req.body || {};
 
 if (!name || !email || !password) {
    return res.status(400).json({
        status: "error",
        message: "Name, email, and password are required"
    });
 }

 const user = await User.findOne({email});
 if(user){
    return res.status(400).json({
        status: "error",
         message: "User already exists"});
 }
 

 if(role !== "admin" && role !== "user"){
    return res.status(400).json({
        status: "error",
         message: "Role must be admin or user"});
 }


 
// password hashing

 const newUser = await User.create({ name, email, password, role});
 
const token = generateToken({id : newUser._id, role: newUser.role });
res.status(201).json({
    _id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    status: "success",
    message: "User created successfully",
    token
});


};

export const login =async (req, res) => {
   const {email, password} = req.body ;
  const user = await User.findOne({email}).select('+password');
  console.log(user);
  if(!user || !user.comparePassword(password)){
  return res.status(400).json({
    status: "error",
    message: "Invalid credentials"
   });
  }
  const token = generateToken({id : user._id, role: user.role });
  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    password: user.password,
    role: user.role,
    status: "success",
    message: "User logged in successfully",
    token
  });

   }
  


export const getme = async (req, res) => {
    const user = await User.findById(req.user.id);
    res.status(200).json({
        status: "success",
        message: "User fetched successfully",
        data :user
       

    });
    
}
export const event = (req, res) => {
    res.send('event')
}

export const eventDetails = (req, res) => {
    res.send('eventDetails')
}

export const eventRegister = (req, res) => {
    res.send('eventRegister')
}