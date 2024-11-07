import axios, { AxiosResponse } from "axios";

const API_URL = 'http://localhost:8000';

interface MovementData {
  data: string;
  ficha_clinica: string;
  item_id: number;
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

export default {
  async addMovement(data: MovementData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/movimentacao/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar movimentação: ' + error.message);
    }
  }
}
