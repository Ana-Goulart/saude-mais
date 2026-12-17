# Saúde+

**O guia de saúde da sua cidade, em qualquer língua.**

Projeto para o **Hackathon Tech Girls** (tema: Saúde Pública).

O Saúde+ é um site para celular (que também pode ser instalado como aplicativo, ou PWA) que ajuda qualquer pessoa a:

- saber **para onde ir** quando precisa de atendimento;
- ver **o que cada unidade de saúde oferece** (especialidades, exames, horários);
- encontrar **unidades com profissionais que falam a sua língua**. O foco são imigrantes que não falam português;
- acompanhar **notícias de saúde** da cidade.

As unidades também terão um painel para cadastrar seus dados. O cidadão **não** precisa criar conta nem fazer login.

> ⚠️ **Todos os dados são fictícios.** A cidade "Cidade Exemplo" (MG), os endereços, telefones e nomes de profissionais foram inventados.
>
> Este site orienta, mas não substitui um profissional de saúde. **Em emergência, ligue 192 (SAMU).**

---

## Idiomas

| Código | Idioma |
|---|---|
| `pt` | Português |
| `en` | English |
| `es` | Español |
| `fr` | Français |
| `ht` | Kreyòl ayisyen (crioulo haitiano) |

Todos os textos da tela ficam na pasta `i18n/`, um arquivo por idioma. Para corrigir uma tradução, edite o arquivo do idioma. **As chaves (o texto à esquerda dos dois-pontos) devem ser iguais em todos os arquivos.**

---

## Tecnologias

Tudo roda em hospedagem compartilhada comum, sem instalar nada:

- **HTML, CSS e JavaScript puro**: sem frameworks, sem npm, sem etapa de "build".
- **PHP 8 + MySQL**, só para a API (dados das unidades, notícias e painel).
- **PWA**: `manifest.json` e service worker (`sw.js`) permitem "adicionar à tela inicial".

---

## Estrutura de pastas

```
saude-mais/
├── index.html            Página única; as telas trocam dentro dela
├── manifest.json         Dados do app instalável (nome, ícone, cores)
├── sw.js                 Service worker (cache e funcionamento offline)
├── .htaccess             Ajustes de segurança para a HostGator
├── assets/
│   ├── css/style.css     Visual (mobile-first, roxo/lilás)
│   └── js/
│       ├── i18n.js       Sistema de tradução
│       ├── cidades.js    Lista de estados e cidades
│       ├── dados.js      Busca as unidades (API ou reserva)
│       ├── unidades.js   Telas de lista e detalhe das unidades
│       ├── triagem.js    CRITÉRIOS do "Onde devo ir?" (para revisão profissional)
│       ├── onde-ir.js    Tela do "Onde devo ir?" (perguntas e resultados)
│       ├── voz.js        Leitura em voz alta (speechSynthesis)
│       ├── acessibilidade.js  A+, "Ouvir esta tela" e "Preciso de ajuda"
│       ├── cartoes.js    Cartões de comunicação
│       └── app.js        Navegação entre telas
├── i18n/                 Textos em cada idioma (pt, en, es, fr, ht) + idiomas.json
├── data/
│   └── unidades.json     Reserva com os mesmos dados do seed.sql (usada sem PHP)
├── icons/                Ícones do app
├── api/
│   ├── config.example.php  Modelo das credenciais do banco
│   ├── db.php              Conexão com o banco (PDO)
│   └── unidades.php        Lista de unidades em JSON
└── sql/
    ├── schema.sql        Cria as tabelas
    └── seed.sql          Dados de exemplo (fictícios)
```

### Telas

As telas usam endereços com `#`, por exemplo `#/boas-vindas`, `#/cidade` e `#/inicio`. Assim, atualizar a página ou abrir um link direto nunca dá erro 404.

| Endereço | Tela |
|---|---|
| `#/boas-vindas` | Escolha do idioma |
| `#/cidade` | Escolha do estado e da cidade |
| `#/inicio` | Início da cidade (atalhos) |
| `#/unidades` | Lista de unidades com filtros (ex.: `#/unidades?idioma=es&servico=odontologia`) |
| `#/unidade/3` | Detalhe da unidade número 3 |
| `#/onde-ir` | "Onde devo ir?" (perguntas e resultado na mesma tela) |
| `#/cartoes` | Cartões de comunicação |
| `#/noticias` | Em construção |

### "Onde devo ir?"

A ferramenta **orienta para o tipo de serviço** (192, UPA ou UBS). Ela **nunca dá diagnóstico**.

São 17 perguntas, uma por tela, com os botões **Sim**, **Não** e **Não tenho certeza**:

| Etapa | Perguntas | "Sim" leva a | "Não tenho certeza" leva a |
|---|---|---|---|
| **Sinais de perigo** | 8 (dor no peito, falta de ar, desmaio, convulsão, AVC, sangramento, acidente, pensamentos de se machucar) | **192** (+ CVV 188 na última) | **Urgente** |
| **Sinais de urgência** | 6 gerais + 2 de dente (inchaço no rosto/boca com febre; dente quebrado ou arrancado por pancada) | **UPA** (nos de dente: **UPA com urgência odontológica**) | **UPA** |
| **Queixas comuns** | Dor de dente comum | **UBS com dentista** | **UBS** |

"Não" em todas as perguntas leva ao resultado **UBS**.

O que cada resultado mostra:

| Resultado | Conteúdo |
|---|---|
| **192** | Botão grande para ligar 192 |
| **Urgente** | Botão vermelho grande "Ligar 192" e a frase "Na dúvida, ligue: um médico orienta pelo telefone". Logo abaixo: "Se não conseguir falar ao telefone, vá agora à UPA mais próxima", com a lista das UPAs |
| **UPA** | Lista das UPAs da cidade, com as que falam a língua da pessoa primeiro |
| **UPA (dente)** | UPAs com urgência odontológica primeiro, depois as outras |
| **UBS** | Lista das UBS, também ordenada pela língua, e o botão "Ver todas as unidades" |
| **UBS (dente)** | Só as UBS com saúde bucal, com as que têm dentista que fala a língua da pessoa primeiro |

Todos os resultados mostram o aviso "Este site orienta, mas não substitui um profissional de saúde." e o botão "Recomeçar". Os resultados UPA e UBS mostram também a observação para bebês, idosos e gestantes.

**Os critérios ficam todos em [`assets/js/triagem.js`](assets/js/triagem.js)**, comentados, para revisão por um profissional de saúde. Os textos das perguntas ficam em `i18n/*.json`, na seção `triagem.sinais`.

**Privacidade:** as respostas ficam só na memória da página. Nada é salvo: nem no navegador (localStorage/sessionStorage), nem no servidor. O endereço também não muda a cada pergunta, então as respostas não ficam no histórico.

### Disponibilidade diária dos profissionais

Cada profissional tem os campos **`presente_hoje`** (sim/não) e **`atualizado_em`** (data e hora). Futuramente, a unidade vai atualizá-los pelo painel.

| Situação | O que o site mostra |
|---|---|
| Atualizado **hoje** e presente | "Hoje: atendimento em [idioma] — [turno]" |
| Atualizado **hoje** e ausente | "Não atende hoje" |
| **Sem atualização hoje** | "Disponibilidade não confirmada hoje" (o campo `presente_hoje` é ignorado) |

Sempre aparece também "atualizado em DD/MM às HH:MM".

Na lista, o selo do idioma indica a situação do dia:
- **verde:** "confirmado hoje";
- **amarelo:** "não confirmado hoje";
- **cinza:** "ausente hoje".

As unidades confirmadas hoje aparecem primeiro.

**Datas dos dados de exemplo:**
- No **`seed.sql`**, as datas são **relativas ao dia da importação** (`CURDATE()`). Por isso, sempre há registros "de hoje" e registros antigos. **No dia da apresentação, reimporte o `seed.sql`.** Isso apaga e recria só os dados de exemplo.
- O **`data/unidades.json`** foi gerado com "hoje" = 17/12/2026. Quando ele é usado em outro dia, o site **desloca as datas** para a demonstração continuar fazendo sentido e avisa no console: `[Saúde+] Demonstração: datas da reserva deslocadas…`. Isso acontece **só com a reserva**, nunca com a API.

### Unidades de saúde

- **Lista:** cada card mostra nome, tipo, bairro, horário e as siglas dos idiomas falados pela equipe. Quando alguém na unidade fala o idioma escolhido no site, aparece um selo verde, por exemplo **"Pale kreyòl"**, e essas unidades vêm primeiro.
- **Filtros:** idioma falado pela equipe (começa no idioma do site) e tipo de unidade (UBS, UPA, hospital). Os filtros ficam guardados no endereço. Assim, ao voltar do detalhe, a lista continua filtrada.
- **Detalhe:** endereço, telefone (toque para ligar), horário, especialidades, exames, outros serviços e a seção **"Quem fala sua língua"**, com os profissionais (função e turno) agrupados por idioma. O idioma da pessoa aparece primeiro. Os nomes dos profissionais não são mostrados.

### De onde vêm os dados

1. O site tenta primeiro **`api/unidades.php`**, que lê o MySQL.
2. Se a API não responder, por exemplo no Live Server (que não roda PHP) ou sem internet, o site usa **`data/unidades.json`** como reserva.
3. O console do navegador (F12 → Console) mostra qual fonte foi usada:
   - `[Saúde+] Unidades carregadas da API…`, ou
   - `[Saúde+] API indisponível… Usando a reserva data/unidades.json`.

> ⚠️ O `data/unidades.json` tem **os mesmos dados do `sql/seed.sql`**. Se você mudar um, mude o outro também.

### Códigos e traduções

Especialidades, exames, serviços, tipos de unidade, turnos, funções e dias da semana são guardados no banco como **códigos** (ex.: `pediatria`, `raio_x`, `manha`, `seg_sex`). O site mostra o nome traduzido que está nos arquivos `i18n/`:

| No banco | Seção no arquivo de idioma |
|---|---|
| `servicos.codigo` (ex.: `raio_x`) | `"servicos"` |
| `unidades.tipo` (`ubs`, `upa`, `hospital`, `ceo`, `consultorio_rua`) | `"tipos"` |
| `unidades.dias_funcionamento` (`seg_sex`…) | `"dias"` |
| `profissionais.funcao` (ex.: `agente_saude`) | `"funcoes"` |
| `profissionais.turno` (`manha`, `tarde`, `noite`, `integral`) | `"turnos"` |

**Para criar um serviço novo**, cadastre o código no banco e acrescente a tradução nos 5 arquivos de idioma.

---

### Unidades: tipos e filtros

| Tipo (código) | O que é |
|---|---|
| `ubs` | Posto de saúde: consultas, vacinas, exames. 3 delas têm saúde bucal (dentista) |
| `upa` | Pronto atendimento 24h. A UPA Norte tem urgência odontológica |
| `hospital` | Casos graves e internação |
| `ceo` | Centro de Especialidades Odontológicas: canal, gengiva, prótese, cirurgia oral, atendimento a pessoas com deficiência |
| `consultorio_rua` | Consultório na Rua: equipe para a população em situação de rua, **sem endereço fixo** |

Na lista há três filtros: **idioma**, **tipo** e **serviço**. Por enquanto, o serviço tem só a opção "Odontologia".

Quando o filtro de serviço está ligado, o idioma vale **só para os profissionais desse serviço**. Exemplo: "Odontologia" + "Español" mostra as unidades com **dentista (ou auxiliar de saúde bucal) que fala espanhol**.

### Cartões de comunicação (`#/cartoes`)

Servem para quando ninguém na unidade fala a língua da pessoa: ela mostra a tela do celular ao profissional.

- **Frases fixas:** estão nos arquivos `i18n/`, seção `cartoes.frases`. O site **não usa tradutor automático**.
- **Como cada cartão aparece:** a frase em **português, em letras grandes**, para o profissional ler, e embaixo, menor, na língua da pessoa. Nas **respostas do profissional** é o contrário: a língua do paciente fica em destaque.
- **"Mostrar para o profissional":** abre o cartão em tela cheia, com fundo claro. O botão do 192 continua visível.
- **"Falar em português":** o celular lê a frase em voz alta (voz pt-BR). O botão só aparece se o navegador tiver esse recurso.
- **Categorias:**
  - Básico
  - Como estou (inclui dor de dente, gengiva sangrando e dente quebrado)
  - Onde dói: desenho do corpo em SVG, com 7 áreas para tocar
  - Intensidade: escala de 0 a 10 com carinhas
  - Informações importantes
  - Meus direitos
  - Respostas do profissional
- **Sem internet:** funciona, porque todos os arquivos estão no cache do service worker.
- **No detalhe da unidade:** o botão "Usar cartões de comunicação" aparece quando ninguém confirmou hoje que fala a língua da pessoa.

### Acessibilidade (cabeçalho de todas as telas)

- **A+:** aumenta letras e botões em 2 níveis. A escolha fica salva no navegador.
- **Ouvir esta tela:** lê o texto da tela no idioma escolhido.
  - Se o celular não tiver voz para o idioma (o crioulo haitiano quase nunca tem), o botão some e aparece um aviso discreto.
- **Preciso de ajuda** (amarelo, diferente do botão vermelho do 192). Abre 3 opções:
  1. **É uma emergência:** liga para o 192.
  2. **Falar com a minha unidade de saúde:** mostra cada unidade com horário e "aberta/fechada agora" e, depois, o botão de ligar.
  3. **Pedir ajuda a um familiar:** abre o WhatsApp (`https://wa.me/?text=…`) com uma mensagem pronta na língua da pessoa: "Preciso de ajuda com a minha saúde. Pode me ligar?"

## Testar no computador (só as telas)

O site precisa ser aberto **por um servidor**: abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos de idioma.

Duas formas fáceis:

- **VS Code:** instale a extensão **Live Server**, clique com o botão direito no `index.html` e escolha **"Open with Live Server"**.
- **Terminal:** dentro da pasta do projeto, rode `python3 -m http.server 8080` e abra `http://localhost:8080`. Isso serve só para testar; na hospedagem não se usa Python.

A API (PHP) só funciona onde houver PHP e MySQL, ou seja, na HostGator.

**O que testar nas unidades:**

1. Escolha **Kreyòl ayisyen**, entre em **Sant sante yo** e veja o selo **"Pale kreyòl"**.
2. Troque os filtros, abra uma unidade e use **"Retounen nan lis la"**: os filtros devem continuar iguais.
3. Abra o console (F12) e veja a mensagem dizendo que a reserva `data/unidades.json` foi usada.
4. Abra a **UBS Jardim das Flores**. Em "Quem fala sua língua", deve aparecer "Hoje: atendimento em…" para alguns profissionais e "Disponibilidade não confirmada hoje" para outros.

**O que testar no "Onde devo ir?":**

1. Responda **Sim** na primeira pergunta: deve aparecer o botão vermelho para ligar 192.
2. Recomece e responda **Não** às 7 primeiras e **Sim** na 8ª (pensamentos de se machucar): devem aparecer o 192 e o CVV (188).
3. Recomece e responda **Não tenho certeza** na 1ª pergunta: o resultado deve ser **Urgente**, com o botão "Ligar 192" e as UPAs logo abaixo.
4. Recomece, responda **Não** às 8 primeiras e **Não tenho certeza** na 9ª: o resultado deve ser **UPA**.
5. Recomece e responda **Não** em todas até a última (dor de dente) e **Sim** nela: o resultado deve mostrar só as UBS com dentista.
6. Recomece e responda **Não** em todas as 17 perguntas: o resultado deve ser UBS, com a lista das UBS.

**O que testar nos cartões e na acessibilidade:**

1. Na tela inicial, toque em **Cartões de comunicação**. Abra um cartão com **"Mostrar para o profissional"**: ele deve ocupar a tela, com letras bem grandes. O botão do 192 continua visível embaixo.
2. Em **Onde dói**, toque no desenho do corpo. Em **Intensidade da dor**, toque num número.
3. Toque em **A+** no cabeçalho: as letras aumentam (2 níveis). O terceiro toque volta ao normal.
4. Toque em **Preciso de ajuda** e teste as 3 opções.
5. Desligue a internet (F12 → Network → Offline) e abra os cartões de novo: eles continuam funcionando.

**Para voltar à primeira tela** durante os testes, abra as ferramentas do navegador (F12) → **Application** (ou **Armazenamento**) → **Local Storage** → apague `saudemais.idioma` e `saudemais.cidade`.

---

## Instalar o banco de dados (HostGator)

1. Entre no **cPanel** da HostGator.
2. Abra **"Bancos de dados MySQL"** (MySQL® Databases):
   - Em **"Criar novo banco de dados"**, digite `saudemais`. O nome final fica parecido com `seuusuario_saudemais`.
   - Em **"Adicionar novo usuário"**, crie um usuário (ex.: `seuusuario_saude`) com uma senha forte. **Anote a senha.**
   - Em **"Adicionar usuário ao banco de dados"**, ligue o usuário ao banco e marque **"Todos os privilégios"**.
3. Volte ao cPanel e abra o **phpMyAdmin**.
4. Clique no banco `seuusuario_saudemais` na coluna da esquerda.
5. Vá na aba **Importar** → escolha o arquivo **`sql/schema.sql`** → clique em **Executar**.
6. Repita o passo 5 com o arquivo **`sql/seed.sql`**.
7. Pronto: na aba **Estrutura** devem aparecer as tabelas `idiomas`, `unidades`, `servicos`, `unidade_servico`, `profissionais`, `profissional_idioma`, `usuarios_painel` e `noticias`.

> ⚠️ Importar o `schema.sql` de novo **apaga todos os dados** do Saúde+ e recria as tabelas vazias.

### Tabelas

| Tabela | Para que serve |
|---|---|
| `idiomas` | Idiomas disponíveis (pt, en, es, fr, ht) |
| `unidades` | UBS, UPAs e hospital: endereço, telefone, horário |
| `servicos` | Especialidades, exames e serviços (vacinação, farmácia…) |
| `unidade_servico` | Qual unidade oferece qual serviço |
| `profissionais` | Equipe de cada unidade: função e turno |
| `profissional_idioma` | Idiomas que cada profissional fala |
| `noticias` | Notícias; as traduções da mesma notícia têm o mesmo `grupo_id` |
| `usuarios_painel` | Login das equipes no painel (senha guardada com criptografia) |

---

## Publicar na HostGator

1. **Configure o banco:** copie `api/config.example.php` para um arquivo novo chamado **`api/config.php`** e preencha com o nome do banco, o usuário e a senha criados acima.
2. No cPanel, abra o **Gerenciador de Arquivos**.
3. Entre na pasta **`public_html`**. Se quiser o site num endereço como `seudominio.com/saude`, crie uma subpasta.
4. Envie **todos os arquivos e pastas** do projeto, incluindo o `.htaccess` e o seu `api/config.php`.
   - Dica: compacte o projeto em `.zip`, envie o zip e use **"Extrair"** no próprio Gerenciador.
   - O `.htaccess` começa com ponto e pode ficar escondido. No Gerenciador, ative **Configurações → "Mostrar arquivos ocultos"**.
5. Confira se o PHP está na versão 8: cPanel → **"Selecionar versão do PHP"** (ou **MultiPHP Manager**).
6. Ative o **SSL (https)**, gratuito na HostGator: cPanel → **SSL/TLS Status** → AutoSSL. **O PWA só pode ser instalado com https.**

### Testar depois de publicar

- Site: `https://seudominio.com/` → deve abrir a tela de idiomas.
- API: `https://seudominio.com/api/unidades.php` → deve mostrar um texto em JSON com 10 unidades.
- Filtro por idioma: `https://seudominio.com/api/unidades.php?idioma=ht` → só unidades com alguém que fala crioulo haitiano.
- Filtro por tipo: `.../api/unidades.php?tipo=upa` (tipos: `ubs`, `upa`, `hospital`, `ceo`, `consultorio_rua`)
- Segurança: `https://seudominio.com/sql/schema.sql` deve dar **erro 404** (bloqueado pelo `.htaccess`).

Se a API mostrar `"Erro ao consultar o banco de dados"`, coloque `'debug' => true` no `config.php` para ver o detalhe. **Depois volte para `false`.**

### Ao publicar uma versão nova

Abra o `sw.js` e aumente o número em `CACHE_VERSION` (hoje: `'v4'` → `'v5'`, e assim por diante). Isso faz os celulares que já instalaram o app buscarem os arquivos novos.

---

## Segurança e privacidade

- O `api/config.php` (senha do banco) **não vai para o Git**: está no `.gitignore`.
- A API usa **PDO com prepared statements**, o que protege contra ataques de "SQL injection".
- O cidadão não cria conta e nenhum dado pessoal dele é guardado no servidor. As respostas do "Onde devo ir?" não são salvas em lugar nenhum. O idioma e a cidade escolhidos ficam apenas no próprio celular (localStorage).
- Nesta versão, todos os dados são fictícios.

---

## Situação do projeto

- [x] **Etapa 1 — Base:** layout, 5 idiomas, telas de idioma, cidade e início, banco de dados, API de unidades e PWA.
- [x] **Etapa 2 — Unidades de saúde:** lista com filtros por idioma e tipo, selo "Fala [idioma]", detalhe com "Quem fala sua língua", reserva `data/unidades.json`.
- [x] **Etapa 3 — "Onde devo ir?" + disponibilidade diária:** triagem 192/UPA/UBS com critérios em `triagem.js`, CVV 188, disponibilidade "hoje" dos profissionais.
- [x] **Etapa 4 — Cartões de comunicação + acessibilidade:** cartões em 7 categorias (corpo e escala de dor), A+, "Ouvir esta tela", "Preciso de ajuda", resultado "Urgente", odontologia (saúde bucal, CEO, urgência odontológica) e Consultório na Rua.
- [ ] **Revisão dos critérios da triagem por profissional de saúde** (`assets/js/triagem.js`)
- [ ] Notícias (API + tela, com "esta notícia em outros idiomas")
- [ ] Painel das unidades (login das equipes e cadastro de dados)
- [ ] Revisão das traduções por pessoas fluentes, principalmente o crioulo haitiano
