export interface Produto {
  id: number;
  nome: string;
  slug: string;
  marca?: string;
  categoria: string;
  preco: number;
  precoPromocional?: number;
  emPromocao: boolean;
  destaque: boolean;
  imagemUrl?: string;
}
