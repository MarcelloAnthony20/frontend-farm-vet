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
      const response = await axios.get(`${API_URL}/setor/listagem`);
      return response;
    } catch (error) {
      console.error('Erro ao buscar setores:', error);
      throw error; 
    }
  }
}
