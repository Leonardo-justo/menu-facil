# Menu Facil

SaaS de cardapio digital para restaurantes, lanchonetes, hamburguerias, pizzarias, cafeterias e negocios de comida.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase-ready data layer
- Deploy recomendado na Vercel

## Funcionalidades

- Login demonstrativo por perfil.
- Painel do dono da plataforma.
- Painel do restaurante.
- Cadastro do restaurante.
- Cadastro de categorias.
- Cadastro de produtos com preco, descricao, preparo e imagem.
- Destaque de produtos.
- Cardapio publico por link.
- QR Code do cardapio.
- Carrinho do cliente.
- Finalizacao de pedido pelo WhatsApp.
- Endereco de entrega e forma de pagamento.
- Registro de pedidos no painel.
- Persistencia local para demonstracao.
- Schema inicial para Supabase em `supabase/schema.sql`.

## Como rodar

```bash
npm install
npm run dev
```

Acesse:

```text
http://127.0.0.1:4181
```

Login de demonstracao:

```text
dono@menu.local
admin123

admin@menu.local
admin123
```

Use `dono@menu.local` para acessar o painel do dono da plataforma. Use `admin@menu.local` para acessar o painel do restaurante.

## Rotas

- `/` login.
- `/admin` painel do dono da plataforma.
- `/painel` painel do restaurante.
- `/cardapio/burger-house` cardapio publico.

## Proximas evolucoes

- Trocar `localStorage` por banco de dados.
- Criar pagina por restaurante com dominio proprio.
- Adicionar controle de horario aberto/fechado.
- Adicionar taxa de entrega por bairro.
- Adicionar pagamentos e impressao de cozinha.
