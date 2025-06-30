import axios, { AxiosResponse } from "axios";

const API_URL = 'http://localhost:8000';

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
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/lote/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar lote: ' + (error.response?.data?.message || error.message));
    }
  },

  async calcBatch(id: number, quantity: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.get(`${API_URL}/calcular-debito/${id}/${quantity}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error("Erro ao resgatar lote: " + error.message);
    }
  },

  async getLotes(): Promise<LoteData[]> {
    try {
      const response: AxiosResponse<LoteData[]> = await axios.get(`${API_URL}/lote/listagem`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar lotes: ' + error.message);
    }

  },

  async getLotesByItemId(item_id: number): Promise<LoteData[]> {
    try {
      const response: AxiosResponse<LoteData[]> = await axios.get(`${API_URL}/lote/item/${item_id}`);
      return response.data;
      
    } catch (error: any) {
      throw new Error('Erro ao buscar lotes: ' + error.message);
    }
  },

  async getBatchByBatchId(id: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.get(`${API_URL}/lote/buscar/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar lote: ' + error);
    }
  },

  async getBatchBySupplier(query: string, page: number): Promise<PageResponse> {
    try {
      const response: AxiosResponse<PageResponse> = await axios.get(`${API_URL}/lote/fornecedor/search`, { params: { query, page } });
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },

  async getTotalValue(): Promise<number> {
    try {
      const response: AxiosResponse<{ valor_total: number }> = await axios.get(`${API_URL}/lotes/valor-total`);
      return response.data.valor_total;
    } catch (error: any) {
      throw new Error('Erro ao buscar valor total do inventário: ' + error.message);
    }
  },

  async getLowStockItems() {
    try {
      const response = await axios.get(`${API_URL}/verificar-estoque-minimo`);
      return response.data.data; 
    } catch (error: any) {
      throw new Error('Erro ao buscar itens com estoque baixo: ' + error.message);
    }
  },

  async getExpiringItems(): Promise<Array<{ item: string; lote: string; validade: string }>> {
    try {
      const response: AxiosResponse<{ data: Array<{ item: string; lote: string; validade: string }> }> =
        await axios.get(`${API_URL}/lote/proximos-vencimento`);
      console.log("Aqui ó: ", response.data);
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens próximos ao vencimento: ' + error.message);
    }
  },
};
