# Mini-mundo: Clínica Veterinária AuMigo

## Contexto

A AuMigo é uma clínica veterinária que atende cães e gatos. Além de consultas e vacinação, a clínica ajuda animais resgatados a encontrar um lar e orienta tutores interessados em cruza responsável. Hoje, as informações estão espalhadas em fichas de papel, mensagens e planilhas. Isso dificulta saber quais animais estão disponíveis, acompanhar solicitações e recuperar o histórico de atendimento.

Por isso, a clínica pediu um sistema com um site público e um banco de dados. No site, visitantes poderão conhecer os serviços e os animais, filtrar cães e gatos e enviar solicitações. A equipe da clínica deverá registrar e acompanhar essas informações no banco.

## Como a clínica funciona

Uma pessoa pode se cadastrar como tutor de um ou mais animais. Cada animal possui nome, espécie, data de nascimento aproximada, porte e observações. Animais atendidos pela clínica podem ter consultas e vacinas registradas. Cada consulta acontece em uma data e horário, é realizada por um veterinário e guarda o motivo do atendimento, as observações e as orientações dadas.

Alguns animais resgatados entram no programa de adoção. Para cada um, a equipe registra uma descrição, a data de entrada e sua situação: disponível, em avaliação ou adotado. Uma pessoa interessada pode enviar uma solicitação para conhecer o animal. A equipe avalia a solicitação e registra a decisão. Um animal adotado deixa de aparecer como disponível no site, mas seu histórico permanece no banco.

A clínica também recebe pedidos de cruza responsável. O tutor pode cadastrar o interesse de seu animal, mas o perfil só pode ser publicado após avaliação veterinária. Pessoas interessadas enviam uma solicitação; a equipe analisa a compatibilidade e registra o andamento. O envio da solicitação não garante que a cruza acontecerá.

Para consultas, o visitante informa seus dados, o nome do pet e uma mensagem. A equipe entra em contato para confirmar data e horário. Uma solicitação enviada pelo site ainda não é uma consulta confirmada.

## Regras de negócio

1. Cada animal possui um identificador único.
2. Um tutor pode estar ligado a vários animais; um animal de estimação possui um tutor responsável por vez.
3. Uma consulta pertence a um animal e é realizada por um veterinário.
4. Uma solicitação de adoção se refere a um animal do programa de adoção e a uma pessoa interessada.
5. Um animal pode receber várias solicitações de adoção, mas só pode ter uma adoção concluída.
6. Apenas animais com situação **disponível** aparecem na página de adoção.
7. Um perfil de cruza só aparece no site depois de aprovado pela equipe veterinária.
8. Toda solicitação deve ter uma situação para que a equipe acompanhe seu andamento.
9. Dados históricos não devem ser apagados quando uma adoção ou solicitação é concluída.

## Desafio para os alunos

Antes de criar as tabelas, façam em grupo:

1. Marquem no texto os possíveis **dados**, **entidades** e **relacionamentos**.
2. Desenhem um diagrama entidade-relacionamento (DER) com cardinalidades.
3. Definam chaves primárias, chaves estrangeiras e campos obrigatórios.
4. Decidam quais situações precisam de valores controlados, como o status de uma adoção.
5. Criem as tabelas no MySQL e insiram dados fictícios para testar consultas.
6. Escrevam consultas para responder: quais animais estão disponíveis para adoção? Quais solicitações ainda aguardam análise? Qual é o histórico de consultas de um animal?

> **Nota para a aula:** o arquivo `database/schema.sql` agora contém uma solução relacional completa para este enunciado. Entregue primeiro apenas o mini-mundo aos alunos e use o SQL depois para comparar as soluções. O site público usa apenas parte das tabelas; consultas, vacinas e conclusões de adoção podem ser exploradas nas aulas seguintes.
