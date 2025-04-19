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

interface SearchResponse {
  data?: any;
  error?: any;
  pagination?: any;
}

export default {
  async addItem(data: ItemData): Promise<ApiResponse> {
    if (!data.descricao_completa || data.descricao_completa.trim() === '') {
      throw new Error('O campo "descrição" não pode estar vazio.');
    }

    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/item/add`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar item: ' + error.message);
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

  async searchItemsByName(query: string, page: number): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> = await axios.get(`${API_URL}/item/buscar/search`, { params: { query, page } });
      return response.data;
    } catch (error: any) {
      return { error: error.message }
    }
  },
  
  async getItemById(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/item/view/${id}`); 
      console.log("Item encontrado:", response.data);
      return response.data;
    } catch (error) {
      console.error(error);
      throw new Error(`Erro ao buscar o item com ID ${id}`);
    }
  },

  async updateItem(id: number, updatedFields: ItemData): Promise<ApiResponse> {
    if (!updatedFields.descricao_completa || updatedFields.descricao_completa.trim() === '') {
      throw new Error('O campo "descrição" não pode estar vazio.');
    }

    try {
      const response = await axios.put(`${API_URL}/item/edit/${id}`, updatedFields);
      console.log('Dados atualizados com sucesso:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar o item:', error);
      throw error;
    }
  },

  async deleteItem(id: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/item/softDelete/${id}`);
      console.log('Item deletado com sucesso:', response.data);

      // Atualizar o front diretamente (exemplo: emitir um evento ou chamar um callback)
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        const event = new CustomEvent('itemDeleted', { detail: { id } });
        window.dispatchEvent(event);
      }

      return response.data;
    } catch (error: any) {
      console.error('Erro ao deletar o item:' + error.message);
      throw error;
    }
  }
};
