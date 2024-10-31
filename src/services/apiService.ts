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
      console.log('Dados recebidos para a página', page, response.data); // Log para verificar a resposta
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens: ' + error.message);
    }
  }
   
  async getItemById(id: number): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/item/view/${id}`); // Faz a requisição direta para o endpoint com o ID
      console.log("Item encontrado:", response.data);
      return response.data; // Retorna o item específico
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
}

export default new ItemService();

