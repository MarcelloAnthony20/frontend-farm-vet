import axios, { AxiosResponse, AxiosError } from "axios";
import API_URL from "./api";
type Response = {
  success?: boolean;
  message?: string;
  error?: string;
  [k: string]: any;
};

interface MovementData {
  tipo_movimentacao: string;
  subtipo_movimentacao: string;
  data: string;
  fornecedor_id: number;

  lote: {
    item_id: number;
    numero_lote: string;
    data_vencimento: string;
    quantidade: number;
  }[];
}

interface ApiResponse {
  status: string;
  data?: any;
  message?: string;
}

interface SearchResponse {
  data?: any;
  error?: any;
  pagination?: any;
}

export default {
  /**
   * Adiciona uma nova movimentação. Lança um erro em caso de falha.
   */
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

  async searchMovement(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes/saida/search`,
        { params: { query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },
  /**
   * Busca movimentações de PERDA com paginação.
   */
  async searchMovementLoss(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes/perda/search`,
        { params: { query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },
  /**
   * Busca movimentações por VENCIMENTO com paginação.
   */
  async searchMovementDue(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes/vencimento/search`,
        { params: { query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },
  /**
   * Busca movimentações de ENTRADA com paginação.
   */
  async searchMovementEntry(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes/entrada/search`,
        { params: { query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  /**
   * Busca um lote específico pelo ID. Lança um erro em caso de falha.
   */
  async getBatchByBatchId(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/movimentacao/lote/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(`Erro ao buscar o lote com ID ${id}`);
    }
  },

  /**
   * Deleta uma movimentação pelo ID e tipo. Lança um erro em caso de falha.
   */
  async deleteMovement(id: number, type: string): Promise<Response> {
    return deleteMovement(id, type);
  },
};

function getAxiosErrorMessage(err: any): string {
  const axErr = err as AxiosError<Response>;
  const data = axErr.response?.data;

  const fromData =
    (typeof data === "string" && data) ||
    data?.message ||
    data?.error ||
    (Array.isArray((data as any)?.errors) && (data as any).errors.join(", ")) ||
    (typeof (data as any)?.detail === "string" && (data as any).detail);

  return fromData || axErr.message || "Erro desconhecido";
}

async function deleteMovement(id: number, type: string): Promise<Response> {
  try {
    const response: AxiosResponse<Response> = await axios.delete(
      `${API_URL}/movimentacao/${type}/${id}`
    );
    if (response.data && response.data.success === false) {
      throw new Error(
        response.data.error || response.data.message || "Falha ao deletar"
      );
    }

    return response.data;
  } catch (error: any) {
    console.dir(error?.response?.data ?? error);

    throw new Error(
      "Erro ao deletar movimentação: " + getAxiosErrorMessage(error)
    );
  }
}
