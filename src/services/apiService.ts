import axios, { AxiosResponse } from 'axios';

const API_URL = 'http://localhost:8000';

interface ItemData {
  codigo_catmat: number;
  descricao_complementar?: string;
  descricao_completa?: string;
  estoque_minimo: number;
  is_ativo: boolean;
  is_controlado: boolean;
  legislacao_especifica?: string;
  nome: string;
  observacao?: string;
  unidade: string;
  tipo_item: string;
}

interface LoteData {
    codigo: string;
    tipo_movimentacao: string;
    quantidade: number;
    valor_unitario: number;
    valor_total: number;
    data_validade?: string;  
    fornecedor_id?: number;  
    observacao?: string;     
}

interface ApiResponse {
  status: string;
  message?: string;
}

export default {
  async addItem(data: ItemData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/item/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar item: ' + error.message);
    }
  },

  async addLote(data: LoteData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/lote/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar lote: ' + (error.response?.data?.message || error.message));
    }
  },

};