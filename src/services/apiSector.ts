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
  async getSectors(): Promise<SectorData[]> {
    try {
      const response: AxiosResponse<ApiResponse<SectorData[]>> = await axios.get(`${API_URL}/setor/listagem`);
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar setores: ' + error.message);
    }
  }
}
