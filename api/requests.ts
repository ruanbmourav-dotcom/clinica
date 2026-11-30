import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { RowDataPacket } from 'mysql2';
import type { PoolConnection } from 'mysql2/promise';
import { pool } from './db.js';

interface IdRow extends RowDataPacket {
  id: number;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  const { nome, email, telefone, petNome, mensagem, tipo, animalId } = req.body ?? {};
  const idAnimal = Number(animalId);

  if (
    typeof nome !== 'string' ||
    nome.trim().length < 2 ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof telefone !== 'string' ||
    telefone.trim().length < 8 ||
    !['agendamento', 'interesse'].includes(tipo) ||
    (tipo === 'agendamento' && (typeof petNome !== 'string' || !petNome.trim())) ||
    (tipo === 'interesse' && (!Number.isInteger(idAnimal) || idAnimal <= 0))
  ) {
    return res.status(400).json({ erro: 'Dados inválidos' });
  }

  let connection: PoolConnection | undefined;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // A mesma pessoa pode enviar várias solicitações. O e-mail identifica seu cadastro.
    await connection.execute(
      `INSERT INTO pessoas (nome, email, telefone) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE nome = ?, telefone = ?`,
      [
        nome.trim().slice(0, 120),
        email.trim().slice(0, 160),
        telefone.trim().slice(0, 30),
        nome.trim().slice(0, 120),
        telefone.trim().slice(0, 30),
      ],
    );
    const [people] = await connection.query<IdRow[]>(
      'SELECT id FROM pessoas WHERE email = ? FOR UPDATE',
      [email.trim().slice(0, 160)],
    );
    const pessoaId = people[0].id;
    const texto = typeof mensagem === 'string' ? mensagem.trim().slice(0, 2000) : null;

    if (tipo === 'agendamento') {
      await connection.execute(
        'INSERT INTO solicitacoes_agendamento (pessoa_id, pet_nome, mensagem) VALUES (?, ?, ?)',
        [pessoaId, petNome.trim().slice(0, 120), texto],
      );
    } else {
      // O animal só aceita interesse se ainda estiver publicado no programa correspondente.
      const [adocao] = await connection.query<RowDataPacket[]>(
        "SELECT animal_id FROM perfis_adocao WHERE animal_id = ? AND situacao = 'disponivel' FOR UPDATE",
        [idAnimal],
      );
      let cruza: RowDataPacket[] = [];
      if (!adocao.length) {
        const [rows] = await connection.query<RowDataPacket[]>(
          "SELECT animal_id FROM perfis_cruza WHERE animal_id = ? AND situacao = 'aprovado' FOR UPDATE",
          [idAnimal],
        );
        cruza = rows;
      }

      if (adocao.length) {
        await connection.execute(
          'INSERT INTO solicitacoes_adocao (animal_id, pessoa_id, mensagem) VALUES (?, ?, ?)',
          [idAnimal, pessoaId, texto],
        );
      } else if (cruza.length) {
        await connection.execute(
          'INSERT INTO solicitacoes_cruza (perfil_animal_id, pessoa_id, mensagem) VALUES (?, ?, ?)',
          [idAnimal, pessoaId, texto],
        );
      } else {
        await connection.rollback();
        return res.status(400).json({ erro: 'Animal indisponível para solicitação' });
      }
    }

    await connection.commit();
    return res.status(201).json({ mensagem: 'Solicitação recebida' });
  } catch {
    if (connection) await connection.rollback();
    return res.status(500).json({ erro: 'Não foi possível salvar a solicitação' });
  } finally {
    connection?.release();
  }
}
