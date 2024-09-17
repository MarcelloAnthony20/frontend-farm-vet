import axios, { AxiosResponse } from 'axios';

const API_URL = 'https://api.exemplo.com';

interface ItemData {
  additionalDesc?: string;
  catmat?: string;
  chosenGroup: string;
  completeDesc?: string;
  isControlled: boolean;
  legislation?: string;
  name: string;
  note?: string;
  unit: string;
}

interface ApiResponse {
  success: boolean;
  data: any;
  message?: string;
}

export default {
  async addItem(data: ItemData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/item`, data);
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao adicionar item: ' + error.message);
    }
  }
};
