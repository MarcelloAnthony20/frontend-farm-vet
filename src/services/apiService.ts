import axios, { AxiosResponse } from 'axios';

const API_URL = 'http://localhost:8000';



interface LoteData {
    id: string; //numero de lote
    tipo_entrada: string;
    quantidade: number;
    valor_unitario: number;
    valor_total: number;
    data_vencimento?: string; 
    data_de_recebimento?: string;  
    fornecedor_id?: number;  
    via_compra: number;
    documento_de_origem: number;
         
}

interface ApiResponse {
  status: string;
  message?: string;
}

export default {
  
  async addLote(data: LoteData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/lote/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar lote: ' + (error.response?.data?.message || error.message));
    }
  },

};