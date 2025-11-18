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
    data_de_recebimento?: string;
    quantidade: number;
    valor_unitario?: number;
    valor_total?: number;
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
  async addMovement(data: MovementData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(
        `${API_URL}/movimentacoes`,
        data
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data) {
        return error.response.data;
      }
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
        `${API_URL}/movimentacoes`,
        { params: { tipo: 'saida', q: query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async searchMovementLoss(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes`,
        { params: { tipo: 'perda', q: query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async searchMovementDue(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes`,
        { params: { tipo: 'vencimento', q: query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async searchMovementEntry(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/movimentacoes`,
        { params: { tipo: 'entrada', q: query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  async getBatchByBatchId(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/lotes/${id}/movimentacoes`);
      return response.data;
    } catch {
      throw new Error(`Erro ao buscar o lote com ID ${id}`);
    }
  },

  async getMovementDetailsById(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/movimentacoes/${id}`);
      return response.data;
    } catch (err: any) {
      throw new Error(`Erro ao buscar detalhes da movimentação ${id}: ${err?.message || err}`);
    }
  },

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
      `${API_URL}/movimentacoes/${id}`
    );

    if (response.data?.success === false) {
      throw new Error(
        response.data.error || response.data.message || "Falha ao deletar"
      );
    }

    return response.data;
  } catch (error: any) {
    throw new Error(
      "Erro ao deletar movimentação: " + getAxiosErrorMessage(error)
    );
  }
}
