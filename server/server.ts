
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import axios from 'axios';
// import dotenv from 'dotenv'; // Assume configured in environment

// dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit for material uploads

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

// --- TEACHER MODULE ---

// 3. Group Analytics
app.get('/api/v1/teacher/group-analytics', validateAuth, async (req: Request, res: Response) => {
  try {
    // In prod: Fetch aggregated data from DB or n8n analytics workflow
    const n8nResponse = await axios.get(`${N8N_WEBHOOK_BASE}/teacher-analytics`, {
      headers: { 'X-GEMINI-KEY': GEMINI_API_KEY }
    });
    res.json(n8nResponse.data);
  } catch (error) {
    // Fallback Mock Data if n8n is offline/mock
    res.json({
      students: [
        { id: '1', name: 'Ana Garcia', progress: 78, effortLevel: 'Alto', lastActive: 'Hace 10 min', riskScore: 12 },
        { id: '2', name: 'Carlos Ruiz', progress: 45, effortLevel: 'Bajo', lastActive: 'Hace 2 días', riskScore: 85 },
        { id: '3', name: 'Mariana López', progress: 92, effortLevel: 'Alto', lastActive: 'Hace 1 hora', riskScore: 5 },
        { id: '4', name: 'Pedro Sánchez', progress: 60, effortLevel: 'Medio', lastActive: 'Hace 5 horas', riskScore: 40 },
      ],
      classAverage: 68
    });
  }
});

// 4. Upload Material (Refine Context)
app.post('/api/v1/teacher/upload-material', validateAuth, async (req: Request, res: Response) => {
  try {
    const { topic, content, sourceType } = req.body;

    // Forward to Vector Ingestion Workflow
    const n8nResponse = await axios.post(`${N8N_WEBHOOK_BASE}/refine-context`, {
      topic,
      content,
      sourceType
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-PINECONE-KEY': PINECONE_KEY,
        'X-GEMINI-KEY': GEMINI_API_KEY
      }
    });

    res.json({ success: true, message: 'Material procesado e indexado correctamente.' });
  } catch (error) {
    console.error('Upload Error', error);
    res.status(503).json({ error: 'Error al indexar material.' });
  }
});

// Start
app.listen(PORT, () => {
  console.log(`Malla-IA Backend Proxy running on port ${PORT}`);
});
