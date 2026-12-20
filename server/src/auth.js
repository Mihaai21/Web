import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import {User} from './models.js';

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error('lipseste jwt_secret din fisierul .env');

const optiuniCookie = {
  httpOnly: true,
  sameSite: 'strict',
};

export function autentificat(req, res, next) {
        try {
        req.user=jwt.verify(req.cookies.token, SECRET);
    }catch{
        return res.status(401).json({error: 'Nu sunteti autentificat'});

    }
    next();
}


export function doarRol(rol) {
  return (req, res, next) => {
    if (req.user.role !== rol) {
      return res.status(403).json({ error: 'Nu ai dreptul sa faci aceasta operatie' });
    }
    next();
  };
}

export const authRouter = express.Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Emailul si parola sunt obligatorii' });
  }

  const user = await User.findOne({ where: { email } });
  const parolaCorecta = user && (await bcrypt.compare(password, user.passwordhash));
  if (!parolaCorecta) {
    return res.status(401).json({ error: 'Email sau parola gresita' });
  }

  const date = { id: user.id, email: user.email, role: user.role };
  const token = jwt.sign(date, SECRET, { expiresIn: '8h' });
  res.cookie('token', token, optiuniCookie);
  res.json(date);
});

authRouter.post('/logout', autentificat, (req, res) => {
  res.clearCookie('token', optiuniCookie);
  res.json({ message: 'Ai iesit din cont' });
});

authRouter.get('/me', autentificat, (req, res) => {
  const { id, email, role } = req.user;
  res.json({ id, email, role });
});
