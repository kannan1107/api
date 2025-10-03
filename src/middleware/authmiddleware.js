



import jwt from 'jsonwebtoken';

export const protect = (req, res, next) => {
    const token = req.headers.authorization;
    console.log('Authorization Header:', token);
    if (!token || !token.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET);
    req.user = decoded;
    next();
   
}