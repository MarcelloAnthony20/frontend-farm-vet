import axios, { AxiosResponse } from 'axios';

const API_URL = 'http://localhost:8000';

interface ApiResponse<T = any> {
  success: string;
  message: string;
  data: T,
}


=========
>>>>>>>>> Temporary merge branch 2
interface SupplierData {
  cnpj: string,
  email?: string,
  nome: string,
  telefone?: string,
}

export default {
  async addSupplier(data: SupplierData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/fornecedores/add`, data);
      return response.data;
    } catch (error: any) {
      return error.response.data;
    }
  },

  async getSupplier(): Promise<SupplierData[]> {
    try {
      const response: AxiosResponse<ApiResponse<SupplierData[]>> = await axios.get(`${API_URL}/fornecedores/listagem`);
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar itens: ' + error.message);
    }
  }
};
