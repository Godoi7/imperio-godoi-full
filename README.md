# Império do Corte Godoi — Sistema Completo

Sistema de barbearia com **backend próprio e banco de dados compartilhado**,
**responsivo** (funciona bem em computador e celular). Tem dois tipos de acesso:

- 👑 **Administrador** — painel completo: dashboard, agenda, serviços,
  barbeiros, clientes, financeiro, Clube de Assinatura, vitrine pública
  e gestão de outros administradores. A primeira conta é criada a
  partir do `.env`; as demais são criadas de dentro do próprio sistema.
- ✂️ **Cliente** — cria a própria conta (com e-mail/senha **ou** login
  com Google), agenda horários (pagando um sinal de 30% via Pix),
  recebe lembrete automático por e-mail 1h antes do horário, e pode
  assinar um plano do Clube de Assinatura (contrato + 1ª mensalidade
  via Pix).

```
imperio-godoi-full/
├── server/     → backend (Node + Express) — API e banco de dados
├── web/        → frontend (React + Vite + Tailwind)
├── Dockerfile
├── docker-compose.yml
└── README.md   → este arquivo
```

---

## 1. Abrir no VS Code

1. Baixe e **extraia o .zip** em uma pasta no seu computador.
2. Abra o VS Code → `Arquivo > Abrir Pasta...` → selecione a pasta
   `imperio-godoi-full`.
3. Instale a extensão **ES7+ React/Redux/React-Native snippets** e
   **Tailwind CSS IntelliSense** (opcional, mas ajuda bastante).
4. Abra um terminal dentro do VS Code (`Ctrl+ ` ` ` ou `Terminal > Novo Terminal`)
   para rodar os comandos dos próximos passos.

Você vai precisar ter o **Node.js instalado** (versão 18 ou mais recente).
Para checar: `node -v` no terminal. Se não tiver, baixe em nodejs.org.

---

## 2. Rodando localmente (para testar)

Abra **dois terminais** dentro do VS Code (um para o servidor, outro para o site).

### Terminal 1 — Backend

```bash
cd server
cp .env.example .env
```

Abra o arquivo `server/.env` e troque pelo menos `OWNER_EMAIL`,
`OWNER_PASSWORD` e `JWT_SECRET` por valores seus. Essa é a conta que
você vai usar para entrar como **Administrador**.


```bash
npm install
npm run dev
```

O backend vai rodar em `http://localhost:4000`. Na primeira vez que
ligar, ele cria automaticamente a conta do dono e alguns serviços/planos
de exemplo (você verá isso no terminal).

### Terminal 2 — Frontend

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

O site vai abrir em `http://localhost:5173`. Acesse esse endereço no
navegador — você verá a tela inicial para escolher **Dono** ou **Cliente**.

> Entre como Administrador com o e-mail/senha que você colocou no `server/.env`
> (acesse pelo link discreto "Acesso administrativo" no rodapé da página inicial).
> Entre como Cliente criando uma conta nova (ou com Google) pela tela de cadastro.

---

## 3. Como funciona o acesso

| | Administrador | Cliente |
|---|---|---|
| Login | primeira conta criada pelo `.env`; as demais são criadas de dentro do sistema (tela "Administradores") | cadastro próprio (nome, telefone, e-mail, senha) **ou** login com Google |
| Vê | tudo: todos os clientes, agendamentos, financeiro, despesas | só os próprios agendamentos e a própria assinatura |
| Pode | criar/editar/excluir serviços, barbeiros, clientes, planos, outros administradores; cancelar qualquer agendamento/assinatura; confirmar sinais e pagamentos | agendar horário (pagando sinal de 30% via Pix), cancelar o próprio agendamento, assinar um plano (contrato + 1ª mensalidade via Pix), avaliar cortes já feitos |

Os dados ficam guardados no **servidor** (arquivo `server/src/data/db.json`,
criado automaticamente), então são realmente compartilhados — qualquer
cliente que acessar o site pelo celular ou computador vê os mesmos
dados, e o administrador vê tudo de qualquer lugar. O site também é
**responsivo**: funciona bem tanto no computador quanto no celular.

### Sobre os pagamentos (Pix)

O sistema gera **QR Code e código "copia e cola" Pix de verdade**,
usando sua própria chave Pix — sem precisar de gateway pago. A
confirmação de recebimento continua **manual** (você confere no banco
e clica em "Confirmar" no sistema), porque um Pix estático não avisa
o sistema sozinho quando cai.

- **Sinal de 30% no agendamento**: ao marcar um horário, o cliente vê
  o QR Code/código Pix para pagar 30% do valor do serviço (reduz
  faltas). No painel do Administrador, a Agenda mostra "Sinal pendente"
  ou "Sinal pago", com botão para confirmar.
- **1ª mensalidade do Clube**: ao assinar um plano, depois de aceitar
  o contrato, o cliente vê o Pix da primeira mensalidade. As
  mensalidades seguintes continuam sendo pagas presencialmente, com o
  administrador clicando em "Registrar pagamento" (mesma lógica de
  antes: **há quanto tempo é assinante**, **último pagamento**, selo
  de "em dia"/"atrasado").
- **Configuração**: defina `PIX_KEY`, `PIX_RECEIVER_NAME` e `PIX_CITY`
  no `.env` do servidor (veja os comentários lá). Sem isso configurado,
  o sistema mostra um aviso no lugar do QR Code, mas continua
  funcionando normalmente.
- **Confirmação 100% automática (opcional, ainda não incluída)**: para
  o sistema atualizar sozinho quando o Pix cair (sem precisar clicar
  em "Confirmar"), é necessário usar uma API de banco/PSP com webhook
  — por exemplo Efí, Mercado Pago ou Asaas. Isso exige abrir conta
  nesse provedor e me passar as credenciais; é só pedir quando decidir
  qual usar.

### Login com Google (só para clientes)

Configure `GOOGLE_CLIENT_ID` no `.env` do servidor **e**
`VITE_GOOGLE_CLIENT_ID` no `.env` do front-end (mesmo valor nos dois).
O passo a passo de como criar isso no Google Cloud Console (gratuito)
está comentado dentro do `server/.env.example`. Sem essa configuração,
o botão do Google simplesmente não aparece — o login por e-mail/senha
continua funcionando normalmente.

### Esqueci minha senha

Tanto administradores quanto clientes têm a opção "Esqueci minha
senha" na tela de login. Isso só envia e-mail de verdade se o SMTP
estiver configurado (mesmas variáveis `SMTP_*` já usadas para os
outros e-mails). Sem SMTP configurado, o link de redefinição aparece
no **log do servidor** (útil para testar localmente).

### Lembrete automático 1 hora antes

O servidor confere a cada 5 minutos se algum agendamento começa daqui
a ~1 hora e manda um **e-mail** de lembrete pro cliente (só funciona
com SMTP configurado). Lembrete automático por **WhatsApp** exigiria
uma API paga (Twilio ou Meta WhatsApp Business) — não incluída aqui;
o botão de WhatsApp que já existe no painel continua sendo manual
(você clica para enviar).

---

## 4. Novidades desta versão

- **Bloqueio de agenda**: na tela Agenda, botão "Bloquear" — dá pra fechar
  um dia inteiro (folga/feriado) ou só um horário específico. Isso já
  bloqueia automaticamente na tela de agendamento do cliente.
- **Duração real dos serviços**: se um serviço tiver mais de 60 minutos
  de duração, ele agora ocupa mais de um horário seguido na agenda.
- **Alerta de inadimplência**: se algum assinante do Clube estiver com
  o pagamento atrasado, aparece um aviso vermelho no topo do Painel.
- **Histórico de pagamentos**: na tela do Clube, clique no texto
  "X pagamentos no total" de qualquer assinante para ver a lista
  completa de datas e valores já registrados.
- **Meta de receita mensal**: no Financeiro, defina uma meta para o mês
  e acompanhe o progresso com uma barra visual.
- **Avaliação pós-corte**: o cliente agora vê "Próximos agendamentos" e
  "Histórico de cortes" separados; nos cortes já feitos, ele pode dar
  uma nota de 1 a 5 estrelas.
- **Múltiplos barbeiros**: nova tela "Barbeiros" no menu do Administrador. Se
  você não cadastrar nenhum, o sistema continua funcionando como uma
  agenda única (nada muda). Ao cadastrar barbeiros, o cliente passa a
  escolher com quem quer cortar, e cada barbeiro tem a própria agenda.
- **Notificação por e-mail** (opcional): configure as variáveis
  `SMTP_*` no `.env` do servidor para enviar e-mails automáticos de
  confirmação/cancelamento de agendamento, boas-vindas e nova
  assinatura. Sem configurar, o sistema funciona normalmente — só não
  envia e-mail nenhum.
- **Vitrine pública + galeria de fotos**: nova tela "Vitrine Pública"
  no menu do Administrador, onde você define endereço, horário de
  funcionamento, um texto de apresentação e sobe fotos de trabalhos
  feitos. Tudo isso aparece na página inicial do site, **antes de
  qualquer login** — é o que atrai novos clientes.
- **Programa de indicação**: todo cliente ganha um código de indicação
  automático (visível na tela do Clube, com botão "Copiar link"). Quem
  se cadastra usando o link/código de alguém fica registrado como
  indicado por essa pessoa. O Administrador vê o ranking de quem mais
  indicou na tela de Clientes. A recompensa (desconto, corte grátis
  etc.) fica a seu critério — o sistema só rastreia quem indicou quem.
- **Site responsivo**: funciona bem tanto no computador quanto no
  celular — o menu do Administrador vira uma gaveta deslizante, e
  todas as grades/telas se ajustam ao tamanho da tela.
- **Login com Google** (para clientes): além de e-mail/senha, o
  cliente pode entrar ou se cadastrar com a conta do Google, num
  clique. Precisa configurar `GOOGLE_CLIENT_ID` (veja seção 3).
- **Um administrador só, gerenciado pelo sistema**: a página que
  antes pedia para escolher entre "Cliente" ou "Dono" foi removida —
  agora a tela inicial é só a vitrine da barbearia com "Entrar"/"Criar
  conta" para clientes, e um link discreto "Acesso administrativo" no
  rodapé. A primeira conta de administrador vem do `.env` (Render); a
  partir daí, você pode criar mais administradores direto pela nova
  tela **Administradores**, sem precisar mexer em variável de
  ambiente nenhuma.
- **Esqueci minha senha**: disponível tanto no login do administrador
  quanto no do cliente.
- **Pagamento via Pix (QR Code + copia e cola)**: sem gateway pago,
  usando sua própria chave Pix. Usado em dois lugares — sinal de 30%
  no agendamento, e 1ª mensalidade do Clube de Assinatura. Veja a
  seção 3 para configurar.
- **Lembrete automático por e-mail, 1h antes do horário**: o servidor
  confere sozinho, a cada 5 minutos, e avisa o cliente por e-mail
  (exige SMTP configurado).
- **Página inicial redesenhada**: visual mais limpo e elegante, sem a
  galeria de fotos (que mudou de lugar — veja abaixo).
- **Aba "Vitrine" na área do cliente**: depois de entrar, o cliente
  tem uma aba própria com endereço, horário, apresentação e a galeria
  de fotos — **organizada por barbeiro** (cada barbeiro com sua seção,
  mais uma seção "Geral" para fotos do salão como um todo). No painel
  do Administrador, ao adicionar uma foto na Vitrine, dá pra marcar de
  qual barbeiro é o trabalho (ou deixar como "Geral").
- **Agenda dividida por barbeiro**: quando há barbeiros cadastrados, a
  lista de agendamentos do dia aparece separada em seções com o nome
  de cada barbeiro, facilitando ver quem corta cada cliente.
- **Telefone obrigatório para clientes**: quem se cadastra com Google
  (que não fornece telefone) é levado automaticamente para uma tela
  de "só mais um passo" pedindo o telefone, antes de liberar o resto
  do sistema — necessário para WhatsApp e lembretes.

---

## 5. Hospedando de verdade (deploy)

Você só precisa hospedar **uma coisa**: o backend (`server/`), porque
ele já entrega o site compilado junto com a API. Escolha uma opção:

### Opção A — Docker (mais simples, funciona em qualquer VPS)

Na raiz do projeto:

```bash
cp .env.example .env
```

Edite o `.env` com suas informações (senha do dono, chave secreta etc).

```bash
docker compose up -d --build
```

Isso já builda o site, sobe o servidor, e guarda os dados num volume
que não se perde quando você atualizar o sistema. Acesse pela porta
`4000` do seu servidor (ex: `http://SEU_IP:4000`). Para usar um domínio
próprio com HTTPS, coloque um proxy na frente (Nginx, Caddy, ou o proxy
já embutido de serviços como Railway/Render).

### Opção B — Render.com ou Railway (mais fácil para quem não tem VPS)

1. Suba este projeto para um repositório no GitHub.
2. No Render/Railway, crie um novo serviço do tipo **Web Service** a
   partir do repositório, apontando para a raiz do projeto (ele
   detecta o `Dockerfile` automaticamente).
3. Configure as variáveis de ambiente do serviço: `JWT_SECRET`,
   `OWNER_NAME`, `OWNER_EMAIL`, `OWNER_PASSWORD`, `CLIENT_ORIGIN`
   (coloque a própria URL pública que a plataforma vai te dar).
   Se quiser já ativar e-mail, Google e/ou Pix, adicione também as
   variáveis `SMTP_*`, `GOOGLE_CLIENT_ID`/`VITE_GOOGLE_CLIENT_ID` e
   `PIX_KEY`/`PIX_RECEIVER_NAME`/`PIX_CITY` (veja a seção 3 e os
   arquivos `.env.example`). Todas são opcionais — sem elas, o
   sistema funciona normalmente, só sem esses recursos específicos.
4. Publique. A plataforma vai te dar uma URL pública (ex:
   `https://imperio-godoi.onrender.com`) — é esse link que você
   compartilha com os clientes.

> ⚠️ Nessas plataformas gratuitas, o disco pode ser reiniciado de tempos
> em tempos. Se isso for um problema, procure a opção de "disco
> persistente" (Render e Railway oferecem planos com isso) e aponte
> para a pasta `server/src/data`.

### Opção C — VPS tradicional (PM2 + Nginx), sem Docker

```bash
cd web && npm install && npm run build   # gera web/dist
cd ../server && npm install --omit=dev
cp .env.example .env                      # edite com seus dados
npm install -g pm2
pm2 start src/index.js --name imperio-godoi
pm2 save
```

Depois configure um Nginx (ou Caddy) como proxy reverso da porta 4000
para o seu domínio, com certificado HTTPS (ex: via Certbot/Let's Encrypt).

---

## 6. Trocar a senha do administrador depois

Agora existem duas formas:

1. **Pela própria tela de login** — clique em "Esqueci minha senha"
   (funciona se o SMTP estiver configurado; sem SMTP, o link aparece
   no log do servidor).
2. **Criando outra conta de administrador** — logado como
   administrador, vá em **Administradores > Novo administrador**.

A primeira conta (a do `.env`) só é criada automaticamente **se ainda
não existir nenhum administrador** no banco.

---

## 7. Estrutura de pastas (resumo)

```
server/
├── src/
│   ├── index.js          → liga o servidor
│   ├── db.js              → banco de dados (arquivo JSON compartilhado)
│   ├── seed.js             → cria a 1ª conta de administrador e dados de exemplo
│   ├── middleware/auth.js  → login e permissões (administrador vs cliente)
│   └── routes/             → uma rota por tipo de dado (services, clients...)
web/
├── src/
│   ├── App.jsx              → rotas do site
│   ├── context/AuthContext.jsx → quem está logado
│   ├── hooks/
│   │   ├── useOwnerData.js  → dados completos (visão do administrador)
│   │   └── useClientData.js → dados restritos (visão do cliente)
│   ├── components/
│   │   ├── GoogleButton.jsx  → botão "Entrar com Google"
│   │   ├── PixPayment.jsx    → QR Code + copia e cola Pix
│   │   └── ui/                → peças de UI reaproveitadas
│   └── pages/
│       ├── auth/    → login/cadastro/esqueci senha (admin e cliente)
│       ├── owner/   → painel do administrador (inclui Administradores, Vitrine, Barbeiros)
│       └── client/  → área do cliente
```

Qualquer dúvida sobre uma parte específica do código, é só perguntar! 💈
