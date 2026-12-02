# Portfólio com API e MySQL

O site usa uma API feita com Node.js e Express. As matérias, projetos, contatos e imagens ficam cadastrados no MySQL.

## O que precisa instalar

- Node.js LTS
- MySQL 8

## Como iniciar

1. Abra o terminal nesta pasta do projeto.
2. Instale as bibliotecas:

   ```powershell
   npm install
   ```

3. Crie o arquivo local de configuração:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Abra `.env` e preencha os dados do MySQL. Troque também `ADMIN_API_KEY` por uma chave secreta com pelo menos 24 caracteres.
5. Crie o banco e os dados iniciais:

   ```powershell
   npm run db:setup
   ```

6. Inicie o site e a API:

   ```powershell
   npm start
   ```

7. Abra `http://localhost:3000`.

O comando de configuração cria o banco `portfolio_tarcisio`, as tabelas e os dados iniciais. As imagens existentes permanecem dentro da pasta `public/images`.

## Rotas principais

- `GET /api/health` — verifica se a API e o MySQL estão disponíveis.
- `GET /api/portfolio` — retorna matérias, projetos, contatos e imagens.
- `/api/subjects` — criar, consultar, editar e remover matérias.
- `/api/projects` — criar, consultar, editar e remover projetos.
- `/api/contacts` — criar, consultar, editar e remover contatos.
- `POST /api/images` — envia uma imagem JPG, PNG ou WEBP (máximo 5 MB).
- `DELETE /api/images/:id` — remove uma imagem.

As operações de escrita precisam do cabeçalho `x-admin-key` com a chave configurada em `.env`. O botão **Editar** pede essa chave e salva textos e imagens pela API.

Exemplo de leitura:

```powershell
Invoke-RestMethod http://localhost:3000/api/portfolio
```

Exemplo de edição de matéria:

```powershell
$headers = @{ "x-admin-key" = "sua-chave-administrativa" }
$body = @{ description = "Descrição atualizada da matéria." } | ConvertTo-Json
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/api/subjects/projeto-front-end -Headers $headers -ContentType "application/json" -Body $body
```

Não publique o arquivo `.env` nem compartilhe sua chave administrativa.
