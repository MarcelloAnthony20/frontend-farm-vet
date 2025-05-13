import axios, { AxiosResponse } from "axios";

const API_URL = 'http://localhost:8000';

interface MovementItem {
  item_id: number;
  lote_id: number;
  quantidade: number;
}
interface MovementData {
  data: string;
  ficha_clinica: string;
  item_id: number;
  itens?: MovementItem[];
  nome_animal: string;
  observacao?: string;
  pessoa_requerente: string;
  quantidade: number;
  requerimento: string;
  setor_id: string;
  tipo_movimentacao: string;
  tipo_saida?: string;
}

interface ApiResponse {
  status: string;
  message?: string;
}

interface DataResponse {
  data?: any;
  error?: any;
  pagination?: any;
}

export default {
  async addMovement(data: MovementData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/movimentacao/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar movimentação: ' + error.message);
    }
  },

  async addPerda(data: MovementData): Promise<ApiResponse> {
    const response = await axios.post(`${API_URL}/movimentacoes/perda`, data);
    return response.data;
  }, 
  
  
  async searchMovement(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(`${API_URL}/movimentacoes/saida/search`, { params: { query, page }});
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },

  async searchMovementLoss(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(`${API_URL}/movimentacoes/perda/search`, { params: { query, page }});
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },

  async searchMovementDue(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(`${API_URL}/movimentacoes/vencimento/search`, { params: { query, page }});
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },
  async searchMovementEntry(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(`${API_URL}/movimentacoes/entrada/search`, { params: { query, page }});
      console.log(response.data);
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },
}
