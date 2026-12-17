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
| `#/unidades` | Lista de unidades com filtros (ex.: `#/unidades?idioma=ht&tipo=UPA`) |
| `#/unidade/3` | Detalhe da unidade número 3 |
| `#/onde-ir`, `#/noticias` | Em construção |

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
| `unidades.tipo` (`UBS`, `UPA`, `HOSPITAL`) | `"tipos"` |
| `unidades.dias_funcionamento` (`seg_sex`…) | `"dias"` |
| `profissionais.funcao` (ex.: `agente_saude`) | `"funcoes"` |
| `profissionais.turno` (`manha`, `tarde`, `noite`, `integral`) | `"turnos"` |

**Para criar um serviço novo**, cadastre o código no banco e acrescente a tradução nos 5 arquivos de idioma.

---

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
- API: `https://seudominio.com/api/unidades.php` → deve mostrar um texto em JSON com 8 unidades.
- Filtro por idioma: `https://seudominio.com/api/unidades.php?idioma=ht` → só unidades com alguém que fala crioulo haitiano.
- Filtro por tipo: `.../api/unidades.php?tipo=UPA`
- Segurança: `https://seudominio.com/sql/schema.sql` deve dar **erro 404** (bloqueado pelo `.htaccess`).

Se a API mostrar `"Erro ao consultar o banco de dados"`, coloque `'debug' => true` no `config.php` para ver o detalhe. **Depois volte para `false`.**

### Ao publicar uma versão nova

Abra o `sw.js` e aumente o número em `CACHE_VERSION` (hoje: `'v2'` → `'v3'`, e assim por diante). Isso faz os celulares que já instalaram o app buscarem os arquivos novos.

---

## Segurança e privacidade

- O `api/config.php` (senha do banco) **não vai para o Git**: está no `.gitignore`.
- A API usa **PDO com prepared statements**, o que protege contra ataques de "SQL injection".
- O cidadão não cria conta e nenhum dado pessoal dele é guardado no servidor. O idioma e a cidade escolhidos ficam apenas no próprio celular (localStorage).
- Nesta versão, todos os dados são fictícios.

---

## Situação do projeto

- [x] **Etapa 1 — Base:** layout, 5 idiomas, telas de idioma, cidade e início, banco de dados, API de unidades e PWA.
- [x] **Etapa 2 — Unidades de saúde:** lista com filtros por idioma e tipo, selo "Fala [idioma]", detalhe com "Quem fala sua língua", reserva `data/unidades.json`.
- [ ] "Onde devo ir?": orientação por situação
- [ ] Notícias (API + tela, com "esta notícia em outros idiomas")
- [ ] Painel das unidades (login das equipes e cadastro de dados)
- [ ] Revisão das traduções por pessoas fluentes, principalmente o crioulo haitiano
