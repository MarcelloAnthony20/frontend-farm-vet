import axios, { AxiosResponse } from 'axios';

const API_URL = 'http://localhost:8000';

interface ItemData {
  codigo_catmat: number;
  descricao_complementar?: string;
  descricao_completa?: string;
  estoque_minimo: number;
  id?: number;
  is_ativo: boolean;
  is_controlado: boolean;
  legislacao_especifica?: string;
  nome: string;
  observacao?: string;
  unidade: string;
  tipo_item: string;
}

interface ApiResponse {
  status: string;
  data?: any;
  message?: string;
}

interface ItemSearchResponse {
  items: ItemData[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_itens: number;
    limit: number;
  };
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

  async getItems(): Promise<ItemData[]> {
    try {
      const response: AxiosResponse<ItemData[]> = await axios.get(`${API_URL}/item/listagem`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao listar itens: ' + error.message);
    }
  },

  async getSearchItems(query: string): Promise<ItemData[]> {
    try {
      const response: AxiosResponse<ItemData[]> = await axios.get(`${API_URL}/item/search`, { params: { query } });
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens: ' + error.message);
    }
  },

  async GetItemById(id: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/item/view/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar item: ' + error.message);
    }
  },

  async getNewSearchItems(query = '', page = 1): Promise<ItemSearchResponse> {
    try {
      const response: AxiosResponse<ItemSearchResponse> = await axios.get(`${API_URL}/item/buscar/search`, {
        params: { query, page },
      });
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens: ' + error.message);
    }
  },
};