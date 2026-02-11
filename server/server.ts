import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import axios from 'axios';
// import dotenv from 'dotenv'; // Assume configured in environment

// dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock Environment Variables for Security
const N8N_WEBHOOK_BASE = process.env.N8N_WEBHOOK_BASE || 'https://n8n.universidad-publica.mx/webhook';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'dummy-key';
const PINECONE_KEY = process.env.PINECONE_KEY || 'dummy-key';
const AUTH_VALIDATION_URL = 'https://portal.universidad.mx/api/auth/validate-token';

// Auth Middleware
const validateAuth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    // In a real scenario, we validate against the University Portal
    // await axios.post(AUTH_VALIDATION_URL, {}, { headers: { Authorization: authHeader } });
    // For demo purposes, we accept any Bearer token
    if (authHeader.startsWith('Bearer ')) {
      next();
    } else {
      throw new Error('Invalid format');
    }
  } catch (error) {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }
};

// --- Endpoints ---

// 1. Query Tutor (Socratic Chat)
app.post('/api/v1/malla-proxy/query-tutor', validateAuth, async (req: Request, res: Response) => {
  try {
    const { message, contextId } = req.body;

    // Forward to n8n with injected secrets
    const n8nResponse = await axios.post(`${N8N_WEBHOOK_BASE}/tutor-query`, {
      message,
      contextId
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-GEMINI-KEY': GEMINI_API_KEY, // Injecting keys here, never on client
        'X-PINECONE-KEY': PINECONE_KEY
      },
      timeout: 15000 // Resilience: 15s timeout
    });

    res.json(n8nResponse.data);
  } catch (error: any) {
    console.error('Proxy Error:', error.message);
    if (error.code === 'ECONNABORTED') {
      res.status(504).json({ error: 'El tutor está tardando demasiado. Intente nuevamente.' });
    } else {
      res.status(503).json({ error: 'Servicio de IA no disponible momentáneamente.' });
    }
  }
});

// 2. Validate Logic (Evidence Submission)
app.post('/api/v1/malla-proxy/validate-logic', validateAuth, async (req: Request, res: Response) => {
  try {
    const { content, draftHistory, assignmentId } = req.body;

    const n8nResponse = await axios.post(`${N8N_WEBHOOK_BASE}/validate-logic`, {
      content,
      draftHistory,
      assignmentId
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-GEMINI-KEY': GEMINI_API_KEY
      }
    });

    res.json(n8nResponse.data);
  } catch (error) {
    res.status(503).json({ error: 'Error al validar evidencia.' });
  }
});

// Start
app.listen(PORT, () => {
  console.log(`Malla-IA Backend Proxy running on port ${PORT}`);
});
