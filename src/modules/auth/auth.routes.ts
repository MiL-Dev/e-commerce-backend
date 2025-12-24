// 1. Imports
import { Router } from 'express';
import { login, register } from './auth.controller';

// 2. Créer le router
const router = Router();

// 3. Déclarer les routes
router.post('/register', register);
router.post('/login', login);  

// 4. Exporter
export default router;