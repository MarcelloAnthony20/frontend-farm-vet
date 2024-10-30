import axios, { AxiosResponse } from "axios";

const API_URL = 'http://localhost:8000';

interface ApiResponse {
  status: boolean;
  message: string;
  data: any;
}

export default {
  async calcBatch(id: number, quantity: number): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.get(`${API_URL}/calcular-debito/${id}/${quantity}`);
      // console.log(response.data.data);
      return response.data.data;
    } catch(error: any) {
      throw new Error("Erro ao resgatar lote: " + error.message);
    }
  }
}
