import axios, { AxiosResponse } from "axios";
import API_URL from "./api";

interface MovementLote {
  item_id: number;
  numero_lote: string;
  data_vencimento: string;
  data_de_recebimento: string;
  quantidade: number;
  valor_unitario: number;
  valor_total: number;
}

interface MovementData {
  tipo_movimentacao: string;
  subtipo_movimentacao: string;
  data: string;
  fornecedor_id: number;
  via_compra: string;
  documento_origem: string;
  lote: MovementLote[];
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
      const response: AxiosResponse<ApiResponse> = await axios.post(
        `${API_URL}/movimentacao/add`,
        data
      );
      return response.data;
    } catch (error: any) {
      throw new Error("Erro ao adicionar movimentação: " + error.message);
    }
  },

  async searchMovement(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(
        `${API_URL}/movimentacoes/saida/search`,
        { params: { query, page } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async searchMovementLoss(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(
        `${API_URL}/movimentacoes/perda/search`,
        { params: { query, page } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async searchMovementDue(query: string, page: number): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(
        `${API_URL}/movimentacoes/vencimento/search`,
        { params: { query, page } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async searchMovementEntry(
    query: string,
    page: number
  ): Promise<DataResponse> {
    try {
      const response: AxiosResponse<DataResponse> = await axios.get(
        `${API_URL}/movimentacoes/entrada/search`,
        { params: { query, page } }
      );
      console.log(response.data);
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },
  async getBatchByBatchId(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/movimentacao/lote/${id}`);
      console.log("Lote encontrado:", response.data);
      return response.data;
    } catch (error) {
      console.error(error);
      throw new Error(`Erro ao buscar o lote com ID ${id}`);
    }
  },
};
