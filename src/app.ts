import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes';

const app = express();

//Middlewares
app.use(express.json());
app.use(express.urlencoded({extended: true }));
app.use(cors());

//Route de test
app.get('/api/health', (req, res) => {
    res.json({ message : 'Server is running perfectly !'});
})

app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'This is a test route',
    timestamp: new Date()
  });
});

//Routes auth
app.use('/api/auth', authRoutes);












const PORT = 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});