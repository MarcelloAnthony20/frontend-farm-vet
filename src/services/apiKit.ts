import axios, { AxiosResponse, AxiosError } from "axios";
import API_URL from "./api";

type Response = {
  success?: boolean;
  message?: string;
  error?: string;
  [k: string]: any;
};

interface KitData {
  nome: string;
  descricao: string;
  items: {
    item_id: number;
    quantidade: number;
  }[];
}

interface ApiResponse {
  status: string;
  data?: any;
  message?: string;
  errors?: any;
}

interface SearchResponse {
  data?: any;
  error?: any;
  pagination?: any;
}

export default {
  /**
   * Cria um novo kit
   * POST /kits
   */
  async addKit(data: KitData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(
        `${API_URL}/kits`,
        data
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data) {
        return error.response.data;
      }
      throw new Error("Erro ao adicionar kit: " + error.message);
    }
  },

  /**
   * Lista/busca kits
   * GET /kits?q=&page=&limit=
   */
  async searchKit(
    query: string,
    page: number,
    limit: number
  ): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(
        `${API_URL}/kits`,
        { params: { q: query, page, limit } }
      );
      return response.data;
    } catch (error: any) {
      return { error: error.message };
    }
  },

  /**
   * Busca kit por ID
   * GET /kits/{id}
   */
  async getKitById(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/kits/${id}`);
      return response.data;
    } catch (err: any) {
      throw new Error(
        `Erro ao buscar detalhes do Kit ${id}: ${err?.message || err}`
      );
    }
  },

  /**
   * Atualiza um kit existente
   * PATCH /kits/{id}
   */
  async updateKit(id: number, data: Partial<KitData>): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.patch(
        `${API_URL}/kits/${id}`,
        data
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data) {
        return error.response.data;
      }
      throw new Error("Erro ao atualizar kit: " + error.message);
    }
  },

  /**
   * Deleta um kit
   * DELETE /kits/{id}
   */
  async deleteKit(id: number): Promise<Response> {
    return deleteKit(id);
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

async function deleteKit(id: number): Promise<Response> {
  try {
    const response: AxiosResponse<Response> = await axios.delete(
      `${API_URL}/kits/${id}`
    );

    if (response.data?.success === false) {
      throw new Error(
        response.data.error || response.data.message || "Falha ao deletar"
      );
    }

    return response.data;
  } catch (error: any) {
    throw new Error("Erro ao deletar kit: " + getAxiosErrorMessage(error));
  }
}
