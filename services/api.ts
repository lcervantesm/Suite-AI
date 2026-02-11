
import { DraftSnapshot, StudentAnalytics, ContextUploadPayload } from '../types';

const API_PROXY_URL = 'http://localhost:3001/api/v1/malla-proxy'; // In prod, this would be relative or env var
const TEACHER_PROXY_URL = 'http://localhost:3001/api/v1/teacher';

const getHeaders = () => {
  const token = localStorage.getItem('auth_token') || 'mock-token';
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const queryTutor = async (message: string, contextId?: string) => {
  try {
    const response = await fetch(`${API_PROXY_URL}/query-tutor`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message, contextId }),
    });

    return await response.json();
  } catch (error) {
    console.error("API Error", error);
    throw error;
  }
};

export const validateLogic = async (content: string, draftHistory: DraftSnapshot[], assignmentId: string) => {
  try {
    const response = await fetch(`${API_PROXY_URL}/validate-logic`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content, draftHistory, assignmentId }),
    });
    return await response.json();
  } catch (error) {
    console.error("API Error", error);
    throw error;
  }
};

// --- Teacher Services ---

export const fetchGroupAnalytics = async (): Promise<{ students: StudentAnalytics[], classAverage: number }> => {
  try {
    const response = await fetch(`${TEACHER_PROXY_URL}/group-analytics`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return await response.json();
  } catch (error) {
    console.error("Teacher API Error", error);
    // Return mock data fallback
    return {
       students: [],
       classAverage: 0
    };
  }
};

export const uploadContextMaterial = async (payload: ContextUploadPayload) => {
  try {
    const response = await fetch(`${TEACHER_PROXY_URL}/upload-material`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    return await response.json();
  } catch (error) {
    console.error("Teacher API Error", error);
    throw error;
  }
};

// Mock function to simulate streaming for the demo since we don't have a real backend running
export const mockStreamTutor = async (
  message: string, 
  onChunk: (text: string) => void,
  onComplete: (sources: any[]) => void
) => {
  const mockResponse = `Entiendo que estás analizando el caso de **Volkswagen Puebla**. 

Para optimizar la cadena de suministro, considera lo siguiente:

$$ \eta = \frac{P_{out}}{P_{in}} $$

¿Cómo crees que afecta el *Just-in-Time* a la resiliencia operativa si hay un corte en la carretera Veracruz-Puebla?`;

  const chunks = mockResponse.split(' ');
  let accumulated = '';
  
  for (let i = 0; i < chunks.length; i++) {
    await new Promise(r => setTimeout(r, 100)); // Simulate latency
    accumulated += chunks[i] + ' ';
    onChunk(accumulated);
  }

  onComplete([
    { title: "Reporte Anual VW México 2023", url: "#" },
    { title: "Estadísticas Logística INEGI", url: "#" }
  ]);
};
