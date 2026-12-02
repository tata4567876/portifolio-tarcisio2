USE portfolio_tarcisio;

INSERT INTO subjects (slug, area, title, description, technologies, sort_order) VALUES
('projeto-front-end', 'Front-end', 'Projeto de Front-end', 'Interface em React 19 com Vite: formulário e lista de livros integrados à API.', 'React · Vite · JavaScript', 1),
('projeto-back-end', 'Back-end', 'Projeto de Back-end', 'API REST em Node.js e Express com Sequelize: rotas, validação e conexão com o MySQL.', 'Node.js · Express · Sequelize', 2),
('testes-back-end', 'Back-end', 'Testes de Back-end', 'Testes para garantir o funcionamento correto do sistema.', 'Testes · Qualidade', 3),
('interacao-com-apis', 'Back-end', 'Interação com APIs', 'Rotas GET, POST, PATCH e DELETE na API e o consumo delas pelo front-end em React.', 'APIs · JSON · HTTP', 4),
('banco-de-dados', 'Dados', 'Banco de Dados', 'MySQL 8: criação do banco e modelagem da tabela de livros com Sequelize.', 'MySQL · Sequelize', 5),
('codificacao-turma-1', 'Programação', 'Codificação para Internet (turma 1)', 'Aprendi lógica de programação e pratiquei com exercícios.', 'Lógica · Código', 6),
('codificacao-turma-2', 'Programação', 'Codificação para Internet (turma 2)', 'Pratiquei código em exercícios para entender melhor o raciocínio da programação.', 'Lógica · Código', 7),
('desenvolvimento', 'Programação', 'Desenvolvimento', 'Práticas de desenvolvimento de software.', 'Desenvolvimento', 8),
('projeto-integrado', 'Projetos', 'Projeto Integrado', 'Front-end, back-end e banco de dados em uma só solução.', 'Full stack', 9),
('introducao-ao-desenvolvimento', 'Projetos', 'Introdução ao Desenvolvimento', 'Base do desenvolvimento e do trabalho em equipe.', 'Fundamentos', 10),
('introducao-a-industria', 'Complementar', 'Introdução à Indústria', 'Ambiente industrial e sua relação com a tecnologia.', 'Indústria', 11),
('sustentabilidade', 'Complementar', 'Sustentabilidade', 'Práticas sustentáveis no trabalho e na tecnologia.', 'Sustentabilidade', 12)
ON DUPLICATE KEY UPDATE
  area = VALUES(area),
  title = VALUES(title),
  description = VALUES(description),
  technologies = VALUES(technologies),
  sort_order = VALUES(sort_order);

INSERT INTO projects (slug, title, subtitle, description, my_part, technologies, details, sort_order) VALUES
(
  'acolher',
  'Acolher: “Falar é o primeiro passo”',
  'INTEGRA SENAI 2026 · protótipo de aplicativo de apoio à saúde mental de adolescentes',
  'Proposta de aplicativo para adolescentes que têm dificuldade de falar sobre o que sentem e encontrar apoio. Em equipe, criamos no Figma um protótipo com 12 telas ligadas e a documentação do projeto.',
  'Pesquisa e análise da demanda.',
  'Figma · Prototipagem · Lean Canvas · Pesquisa documental',
  JSON_ARRAY(
    JSON_OBJECT('group', 'O que o app propõe', 'title', 'Registro de humor', 'description', 'O usuário escolhe como foi o dia, de “muito difícil” a “muito bem”, e salva um registro de exemplo.'),
    JSON_OBJECT('group', 'O que o app propõe', 'title', 'Diário pessoal', 'description', 'Espaço para escrever o que sente, com histórico de registros.'),
    JSON_OBJECT('group', 'O que o app propõe', 'title', 'Conversa simulada de acolhimento', 'description', 'Uma conversa de apoio ilustrativa, que deixa claro que não substitui profissionais.'),
    JSON_OBJECT('group', 'O que o app propõe', 'title', 'Buscar ajuda', 'description', 'Orientação para procurar uma pessoa de confiança ou apoio profissional.'),
    JSON_OBJECT('group', 'O que o app propõe', 'title', 'Privacidade', 'description', 'Telas de privacidade e de exclusão do histórico. Todos os dados do protótipo são fictícios.'),
    JSON_OBJECT('group', 'Como foi desenvolvido', 'title', 'Etapas', 'description', 'Pesquisamos o problema, criamos as ideias, escolhemos as funções, fizemos o protótipo no Figma e organizamos a apresentação.'),
    JSON_OBJECT('group', 'Como foi desenvolvido', 'title', 'Entregas do INTEGRA SENAI', 'description', 'Fizemos o diagnóstico do problema, pesquisamos aplicativos parecidos, criamos o plano do projeto e registramos como usamos a ideia no MVP.'),
    JSON_OBJECT('group', 'Como foi desenvolvido', 'title', 'Transparência', 'description', 'Este projeto é um protótipo. Ele não tem back-end, login, banco de dados ou uma inteligência artificial real. Ainda não foi testado com adolescentes.'),
    JSON_OBJECT('group', 'Como foi desenvolvido', 'title', 'Próximos passos', 'description', 'Gostaríamos de testar o protótipo com adolescentes, com autorização, pedir a opinião de psicólogos e cuidar melhor da segurança e da privacidade.')
  ),
  1
),
(
  'minha-estante',
  'Minha Estante',
  'Aplicação simples feita com API, React, Git e GitHub.',
  'Aplicação para cadastrar os livros que quero ler e marcar os que já li. Construí a API com Node.js, Express, Sequelize e MySQL e a tela em React.',
  NULL,
  'Node.js · Express · Sequelize · MySQL · React 19 · Vite · Git · GitHub',
  JSON_ARRAY(
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 1 · Estrutura da API', 'description', 'Servidor Express, conexão com o MySQL e rota de saúde.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 2 · Cadastro e listagem', 'description', 'Model Livro, rotas GET e POST em /api/livros e validação.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 3 · Status de leitura', 'description', 'Campo lido, rotas PATCH e DELETE e documentação no README.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 4 · Estrutura do front-end', 'description', 'React com Vite, visual padrão SENAI e conexão com a API.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 5 · Formulário e lista', 'description', 'Tela de cadastro e lista de livros integradas à API.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 6 · Lido e excluir', 'description', 'Botões para marcar como lido e excluir livros.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'PR 7 · Correção visual', 'description', 'Ajuste do alinhamento dos botões de ação.'),
    JSON_OBJECT('group', 'Pull Requests', 'title', 'Versão 1.0.0', 'description', 'Tag e release no GitHub: a primeira versão pronta.'),
    JSON_OBJECT('group', 'Git e GitHub', 'title', 'GitHub Flow', 'description', 'A branch principal deve continuar funcionando. Para cada tarefa, criamos uma branch, enviamos o código e fazemos um Pull Request antes de juntar na main.'),
    JSON_OBJECT('group', 'Git e GitHub', 'title', 'Commits', 'description', 'Usamos mensagens simples para explicar o que mudou, por exemplo: feat(api): cria model Livro com Sequelize.'),
    JSON_OBJECT('group', 'Git e GitHub', 'title', 'Qualidade', 'description', 'Antes de cada mudança, verificamos o código nas duas partes do projeto e pedimos a revisão de um colega.')
  ),
  2
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  subtitle = VALUES(subtitle),
  description = VALUES(description),
  my_part = VALUES(my_part),
  technologies = VALUES(technologies),
  details = VALUES(details),
  sort_order = VALUES(sort_order);

INSERT INTO contacts (type, label, value, sort_order) VALUES
('email', 'E-mail', 'Tarcisio.n.filho6@aluno.senai.br', 1),
('linkedin', 'LinkedIn', 'Ainda vou adicionar meu perfil.', 2),
('github', 'GitHub', 'Ainda vou adicionar meus projetos.', 3)
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  value = VALUES(value),
  sort_order = VALUES(sort_order);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/front-end/projeto-front-end.jpg', 'Imagem do projeto de Front-end', TRUE, 1 FROM subjects s WHERE s.slug = 'projeto-front-end'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/back-end/projeto-back-end.jpg', 'Imagem do projeto de Back-end', TRUE, 1 FROM subjects s WHERE s.slug = 'projeto-back-end'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/back-end/testes-back-end.jpg', 'Imagem dos testes de Back-end', TRUE, 1 FROM subjects s WHERE s.slug = 'testes-back-end'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/back-end/interacao-com-apis.jpg', 'Imagem da matéria de APIs', TRUE, 1 FROM subjects s WHERE s.slug = 'interacao-com-apis'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/dados/banco-de-dados.jpg', 'Imagem da matéria de Banco de Dados', TRUE, 1 FROM subjects s WHERE s.slug = 'banco-de-dados'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/programacao/codificacao-turma-1.jpg', 'Imagem da turma 1 de Codificação para Internet', TRUE, 1 FROM subjects s WHERE s.slug = 'codificacao-turma-1'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/programacao/codificacao-turma-2.jpg', 'Imagem da turma 2 de Codificação para Internet', TRUE, 1 FROM subjects s WHERE s.slug = 'codificacao-turma-2'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/programacao/desenvolvimento.jpg', 'Imagem da matéria de Desenvolvimento', TRUE, 1 FROM subjects s WHERE s.slug = 'desenvolvimento'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT s.id, NULL, 'images/materias/projetos/projeto-integrado.jpg', 'Imagem do Projeto Integrado', TRUE, 1 FROM subjects s WHERE s.slug = 'projeto-integrado'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/visao-geral-12-telas.jpg', 'Visão geral das 12 telas do Acolher', FALSE, 1 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-1-boas-vindas.jpg', 'Tela Boas-vindas do Acolher', FALSE, 2 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-2-humor.jpg', 'Tela Humor do Acolher', FALSE, 3 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-3-dia-registrado.jpg', 'Tela Dia registrado do Acolher', FALSE, 4 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-4-diario.jpg', 'Tela Diário do Acolher', FALSE, 5 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-5-conversa.jpg', 'Tela Conversa do Acolher', FALSE, 6 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-6-resposta.jpg', 'Tela Resposta do Acolher', FALSE, 7 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);

INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order)
SELECT NULL, p.id, 'images/projetos/acolher/video-7-buscar-ajuda.jpg', 'Tela Buscar ajuda do Acolher', FALSE, 8 FROM projects p WHERE p.slug = 'acolher'
ON DUPLICATE KEY UPDATE path = VALUES(path);
