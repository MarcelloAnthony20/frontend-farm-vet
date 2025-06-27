import axios, { AxiosResponse } from 'axios'

const API_URL = 'http://localhost:8000'

export interface ItemEstoque {
  item_id: number
  item_nome: string
  quantidade: number
  unidade_medida: string
  valor_unitario: number
  valor_total: number
}

export interface SomaPorTipo {
  material: number
  farmacologico: number
  medicamento_vet: number
}

export interface PosicaoEstoqueData {
  itens: ItemEstoque[]
  valor_total_estoque: number
  soma_por_tipo: SomaPorTipo
}

export interface ApiResponse<T> {
  success: boolean
  data?: T | null
  message?: string
}

export default {
  async getPosicaoEstoque(
    tipo_item?: 'material' | 'farmacologico' | 'medicamento_vet',
    unidade?: string
  ): Promise<ApiResponse<PosicaoEstoqueData>> {
    try {
      const params: Record<string, any> = {}
      if (tipo_item)  params.tipo_item = tipo_item
      if (unidade)    params.unidade   = unidade

      const resp: AxiosResponse<ApiResponse<PosicaoEstoqueData>> =
        await axios.get(`${API_URL}/relatorio/estoque/posicao`, { params })

      if (resp.status === 204) {
        return { success: true, data: null, message: 'Sem conteúdo' }
      }

      return resp.data
    } catch (e: any) {
      console.error('Erro no getPosicaoEstoque:', e)
      return { success: false, message: e.message }
    }
  }, 

  async getRelatorioEntradas(filtros: Record<string, any> = {}): Promise<ApiResponse<any[]>> {
    try {
      const params = {
        tipo: 'entrada',
        data_inicio: filtros.data_inicio,
        data_fim: filtros.data_fim,
        subtipo: filtros.origem,
        categoria: filtros.categoria,
        nome_item: filtros.nome_item,
      };
  
      const resp: AxiosResponse<ApiResponse<any[]>> =
        await axios.get(`${API_URL}/relatorio/movimentacao`, { params });
  
      if (resp.status === 204) {
        return { success: true, data: [], message: 'Sem conteúdo' };
      }
  
      return resp.data;
    } catch (e: any) {
      if (e.response) {
        console.error('Resposta de erro da API:', e.response.data);
        return e.response.data;
      } else {
        console.error('Erro no getRelatorioEntradas (sem response):', e);
        return { success: false, message: e.message };
      }
    }
  }, 

  async getRelatorioSaidas(filtros: Record<string, any> = {}): Promise<ApiResponse<any[]>> {
    try {
      const params = {
        tipo: 'saida',
        data_inicio: filtros.data_inicio,
        data_fim: filtros.data_fim,
        tipo_saida: filtros.tipo_saida,
        setor_id: filtros.setor_id,
        nome_item: filtros.nome_item,
        ficha_clinica: filtros.ficha_clinica,
        categoria: filtros.categoria 
      };
  
      const resp: AxiosResponse<ApiResponse<any[]>> =
        await axios.get(`${API_URL}/relatorio/movimentacao`, { params });
  
      if (resp.status === 204) {
        return { success: true, data: [], message: 'Sem conteúdo' };
      }
  
      if (resp.status >= 400 || resp.data.success === false) {
        console.error('Resposta de erro da API:', resp.data);
        return resp.data;
      }
  
      return resp.data;
    } catch (e: any) {
      console.error('Erro no getRelatorioSaidas:', e);
      return { success: false, message: e.message };
    }
  }
  
  
}
