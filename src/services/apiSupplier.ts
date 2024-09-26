import axios, { AxiosResponse } from 'axios';

const API_URL = 'http://localhost:8000';

interface SupplierData {
  cnpj: string,
  email?: string,
  nome: string,
  telefone?: string,
}

interface ApiResponse {
  success: string;
  message: string;
}

export default {
  async add(data: SupplierData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/fornecedores/add`, data);
      return response.data;
    } catch (error: any) {
      return error.message;
      // throw new Error('Erro ao adicionar item: ' + error.message);
    }
  }
};