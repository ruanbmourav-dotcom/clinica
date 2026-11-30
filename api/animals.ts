import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { RowDataPacket } from 'mysql2';
import { pool } from './db.js';

interface AnimalRow extends RowDataPacket {
  id: number;
  nome: string;
  especie: 'Cachorro' | 'Gato';
  idade: string;
  porte: string;
  descricao: string;
  emoji: string;
  cor: string;
  finalidade: 'adocao' | 'cruza';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ erro: 'Método não permitido' });
  try {
    const [rows] = await pool.query<AnimalRow[]>(
      `SELECT a.id, a.nome, a.especie,
              CASE
                WHEN a.nascimento_aproximado IS NULL THEN 'Idade não informada'
                WHEN TIMESTAMPDIFF(MONTH, a.nascimento_aproximado, CURDATE()) < 12
                  THEN CONCAT(TIMESTAMPDIFF(MONTH, a.nascimento_aproximado, CURDATE()), ' meses')
                ELSE CONCAT(TIMESTAMPDIFF(YEAR, a.nascimento_aproximado, CURDATE()), ' anos')
              END AS idade,
              CASE a.porte WHEN 'Medio' THEN 'Médio' ELSE a.porte END AS porte,
              p.descricao, a.emoji, a.cor, 'adocao' AS finalidade
       FROM animais a
       JOIN perfis_adocao p ON p.animal_id = a.id
       WHERE p.situacao = 'disponivel'
       UNION ALL
       SELECT a.id, a.nome, a.especie,
              CASE
                WHEN a.nascimento_aproximado IS NULL THEN 'Idade não informada'
                WHEN TIMESTAMPDIFF(MONTH, a.nascimento_aproximado, CURDATE()) < 12
                  THEN CONCAT(TIMESTAMPDIFF(MONTH, a.nascimento_aproximado, CURDATE()), ' meses')
                ELSE CONCAT(TIMESTAMPDIFF(YEAR, a.nascimento_aproximado, CURDATE()), ' anos')
              END AS idade,
              CASE a.porte WHEN 'Medio' THEN 'Médio' ELSE a.porte END AS porte,
              p.descricao, a.emoji, a.cor, 'cruza' AS finalidade
       FROM animais a
       JOIN perfis_cruza p ON p.animal_id = a.id
       WHERE p.situacao = 'aprovado'
       ORDER BY id`,
    );
    return res.status(200).json(rows);
  } catch {
    return res.status(500).json({ erro: 'Não foi possível carregar os animais' });
  }
}
