import axios, { AxiosResponse } from "axios";
import API_URL from './api'; 

interface ApiResponse {
  status: string;
  message?: string;
  data?: any;
}

interface LoteData {
  numero_lote: number; //numero de lote
  item_id: number;
  tipo_movimentacao: string;
  quantidade: number;
  valor_unitario: number;
  valor_total: number;
  data_vencimento?: string;
  data_de_recebimento?: string;
  fornecedor_id?: number;
  via_compra: string;
  documento_de_origem: string;
}

interface PageResponse {
  data?: any;
  error?: any;
  pagination?: any;
}

export default {
  async addLote(data: LoteData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/lotes`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar lote: ' + (error.response?.data?.message || error.message));
    }
  },

  async calcBatch(id: number, quantity: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.get(`${API_URL}/itens/${id}/calculo-debito`, { params: { quantidade: quantity } });
      return response.data.data;
    } catch (error: any) {
      throw new Error("Erro ao resgatar lote: " + error.message);
    }
  },

  async getLotes(): Promise<LoteData[]> {
    try {
      const response: AxiosResponse<LoteData[]> = await axios.get(`${API_URL}/lotes`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar lotes: ' + error.message);
    }

  },

  async getLotesByItemId(item_id: number): Promise<LoteData[]> {
    try {
      const response: AxiosResponse<LoteData[]> = await axios.get(`${API_URL}/itens/${item_id}/lotes`);
      return response.data;

    } catch (error: any) {
      throw new Error('Erro ao buscar lotes: ' + error.message);
    }
  },

  async getBatchByBatchId(id: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.get(`${API_URL}/lotes/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar lote: ' + error);
    }
  },

  async getBatchBySupplier(query: string, page: number): Promise<PageResponse> {
    try {
      const response: AxiosResponse<PageResponse> = await axios.get(`${API_URL}/lotes`, { params: { fornecedor: query, page } });
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },

  async getTotalValue(): Promise<number> {
    try {
      const response: AxiosResponse<{ success: boolean; data: { valor_total: number } }> = await axios.get(`${API_URL}/lotes/estatisticas`);
      return response.data.data.valor_total;
    } catch (error: any) {
      throw new Error('Erro ao buscar valor total do inventário: ' + error.message);
    }
  },

  async getLowStockItems() {
    try {
      const response = await axios.get(`${API_URL}/itens/estoque-minimo`);
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens com estoque baixo: ' + error.message);
    }
  },

  async getExpiringItems(): Promise<Array<{ item: string; lote: string; validade: string }>> {
    try {
      const response: AxiosResponse<{ success: boolean; data: Array<{ item: string; lote: string; validade: string }> }> =
        await axios.get(`${API_URL}/lotes`, { params: { vencimento_em_dias: 30 } });
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens próximos ao vencimento: ' + error.message);
    }
  },
};
