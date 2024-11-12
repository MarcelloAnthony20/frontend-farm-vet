import axios, { AxiosResponse } from "axios";

const API_URL = 'http://localhost:8000';

interface ApiResponse<T> {
  data: T;
}

interface SectorData {
  codigo: string;
  nome: string;
}

export default {
  async getSectors() {
    try {
      const response = await axios.get(`${API_URL}/setor/listagem`);  // Certifique-se de que a rota esteja correta
      return response;
    } catch (error) {
      console.error('Erro ao buscar setores:', error); // Exibe o erro no console para mais detalhes
      throw error;  // Lança o erro para ser capturado no componente
    }
  }
}
