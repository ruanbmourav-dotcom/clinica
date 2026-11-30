export type Page = 'inicio' | 'servicos' | 'adocao' | 'cruza' | 'contato';
export type Species = 'Cachorro' | 'Gato';

export interface Animal {
  id: number;
  nome: string;
  especie: Species;
  idade: string;
  porte: string;
  descricao: string;
  emoji: string;
  cor: string;
  finalidade: 'adocao' | 'cruza';
}
