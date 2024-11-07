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

interface ApiResponse {
  status: string;
  message?: string;
}

class ItemService {
  // Método para buscar itens
  async getItems(page: number): Promise<ItemData[]> {
    try {
      const response: AxiosResponse<ItemData[]> = await axios.get(`${API_URL}/item/listagem`, {
        params: { page }
      });
      console.log('Dados recebidos para a página', page, response.data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens: ' + error.message);
    }
  }
  
   // Método para buscar itens pelo id
  async getItemById(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/item/view/${id}`); 
      console.log("Item encontrado:", response.data);
      return response.data;
    } catch (error) {
      console.error(error);
      throw new Error(`Erro ao buscar o item com ID ${id}`);
    }
  }
  
  // Método para adicionar item
  async addItem(data: ItemData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/item/add`, data);
      return response.data;  // Retorna a resposta da API após o envio dos dados
    } catch (error: any) {
      throw new Error('Erro ao adicionar item: ' + error.message);
    }
  }

  // Método para atualizar os atributos do item
  async updateItem(id: number, updatedFields: ItemData) {
    try {
      const response = await axios.put(`${API_URL}/item/edit/${id}`, updatedFields);
      console.log('Dados atualizados com sucesso:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar o item:', error);
      throw error;
    }
  }
}
export default new ItemService();

