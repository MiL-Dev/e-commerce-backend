import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { RegisterRequest, LoginRequest, AuthResponse } from './auth.types';

const prisma = new PrismaClient();

// Vérifier que les variables d'environnement existent
if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRES_IN) {
  throw new Error('JWT_SECRET and JWT_EXPIRES_IN must be defined in .env');
}

export async function register(req: Request, res: Response) {
  try {
// 1. Récupérer les données du body
    const { email, password, firstName, lastName } = req.body as RegisterRequest;
    
// 2. Vérifier que l'email n'existe pas déjà
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
      }
    });

// 5. Générer un JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET as string,
        { expiresIn: process.env.JWT_EXPIRES_IN } as jwt.SignOptions
      );

// 6. Renvoyer le token + infos user
    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      }
    };
    
    return res.status(201).json(response);

  } catch (error) {
    return res.status(500).json({ error: 'Registration failed' });
  }
}

export async function login(req: Request, res: Response){
  try{
    //1 recupérer email et password
    const { email, password } = req.body as LoginRequest;

    //2 vérifier que l'utilisateur existe
    const user =  await prisma.user.findUnique({
      where: { email }
    });
    //3 si pas d'utilisateur, renvoyer une erreur
    if(!user){
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    //4 vérifier que le mot de passe est correct
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    //5 générer un token JWT 
    const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET as string,
        { expiresIn: process.env.JWT_EXPIRES_IN } as jwt.SignOptions
      );

    // 6. Renvoyer le token + infos user
    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      }
    };
    
    return res.status(200).json(response);
  }


  catch(error){
    return res.status(500).json({ error: 'Login failed' });
  }

}

