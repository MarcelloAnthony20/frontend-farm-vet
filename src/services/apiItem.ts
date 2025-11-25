import axios, { AxiosResponse } from 'axios';
import API_URL from './api'; 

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

interface SearchResponse {
  data?: any;
  error?: any;
  pagination?: any;
}

export default {
  async addItem(data: ItemData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/itens`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar item: ' + error.message);
    }
  },

  async getSearchItems(query: string): Promise<ItemData[]> {
    try {
      const response: AxiosResponse<ItemData[]> = await axios.get(`${API_URL}/itens`, { params: { q: query } });
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens: ' + error.message);
    }
  },

  async searchItemsByName(query: string, page: number): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(`${API_URL}/itens`, { params: { q: query, page } });
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },

  async getItemById(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/itens/${id}`);
      console.log("Item encontrado:", response.data);
      return response.data;
    } catch (error) {
      console.error(error);
      throw new Error(`Erro ao buscar o item com ID ${id}`);
    }
  },

  async updateItem(id: number, updatedFields: any) {
    try {
      const response = await axios.patch(`${API_URL}/itens/${id}`, updatedFields);
      console.log('Dados atualizados com sucesso:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar o item:', error);
      throw error;
    }
  },

 
  async deleteItem(id: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.patch(`${API_URL}/itens/${id}`, { is_ativo: false });
      console.log('Item desativado com sucesso:', response.data);

      // Atualizar o front diretamente (exemplo: emitir um evento ou chamar um callback)
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        const event = new CustomEvent('itemDeleted', { detail: { id } });
        window.dispatchEvent(event);
      }

      return response.data;
    } catch (error: any) {
      console.error('Erro ao desativar o item:', error.message);
      throw error;
    }
  },

  async searchDesativados(query: string = '', page: number = 1, limit: number = 60): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(`${API_URL}/itens`, {
        params: { status: 'inativo', q: query, page, limit }
      });
      return response.data;
    } catch (error: any) {
      console.error('Erro ao buscar itens desativados:', error.message);
      return { error: error.message };
    }
  },

  async reactivateItem(id: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.patch(`${API_URL}/itens/${id}`, { is_ativo: true });
      console.log('Item reativado com sucesso:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Erro ao reativar o item:', error.message);
      throw error;
    }
  }
};
