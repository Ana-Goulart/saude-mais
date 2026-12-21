# Saúde+

**O guia de saúde da sua cidade, em qualquer língua.**

Projeto para o **Hackathon Tech Girls**, tema **Saúde Pública**.

O Saúde+ é um site para celular, que também pode ser instalado como aplicativo (PWA). Ele mostra a qualquer pessoa, em 5 idiomas, **para onde ir** quando precisa de atendimento, **o que cada unidade de saúde oferece** e **onde há profissionais que falam a sua língua hoje**. Também mostra o movimento das UPAs, alertas de saúde ligados ao clima e as notícias de saúde da cidade. O cidadão não precisa criar conta. As unidades atualizam equipe e movimento por um painel, e a secretaria de comunicação publica as notícias pelo mesmo painel.

🔗 **Site no ar:** <https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br>

> ⚠️ **Todos os dados são fictícios.** A cidade "Cidade Exemplo" (MG), os endereços, os telefones e os nomes de profissionais foram inventados.

---

## O problema

O SUS é universal, mas, na prática, o acesso esbarra na falta de informação e, para quem não fala português, também no idioma.

1. **Barreira de idioma para estrangeiros.** O Brasil tem pouco mais de 2 milhões de imigrantes, de 200 nacionalidades, presentes em todos os estados. Venezuelanos, haitianos, cubanos e angolanos são os maiores grupos ([Agência Gov / OBMigra, abr/2026](https://agenciagov.ebc.com.br/noticias/202604/brasil-abriga-2-milhoes-de-migrantes-de-200-nacionalidades-aponta-estudo); [ACNUR](https://www.acnur.org/br/noticias/notas-informativas/relatorio-aponta-2-milhoes-de-pessoas-refugiadas-e-migrantes-no-brasil)). O atendimento é um direito, mas o idioma, a cultura e as falhas de informação dificultam a consulta e a continuidade do cuidado ([Band, abr/2026](https://www.band.com.br/saude/barreiras-e-falta-de-dados-travam-acesso-de-imigrantes-a-saude); [Tribuna de Minas, abr/2026](https://tribunademinas.com.br/especiais/saude/29-04-2026/barreiras-no-sus-dificultam-acesso-de-migrantes-a-saude-no-brasil.html)). Hoje, nenhum serviço informa em quais unidades há profissionais que falam a língua do paciente.

2. **Dúvida sobre onde ir.** Muita gente não sabe se o seu caso é para a UBS, a UPA ou o SAMU. Casos simples acabam nas UPAs, que ficam mais cheias, e a espera gera desgaste entre pacientes e equipes.

3. **Informações das unidades espalhadas.** Endereço, horário, especialidades e exames de cada unidade estão em sites e aplicativos diferentes, ou não estão em lugar nenhum. Uma busca na internet nem sempre mostra as unidades do SUS do bairro.

4. **Notícias de saúde difíceis de acompanhar.** Campanhas de vacinação, mutirões e mudanças de horário ficam no portal da prefeitura ou nas redes sociais, e quem não acompanha esses canais não fica sabendo.

5. **Sem saber o movimento antes de sair de casa.** A pessoa vai à unidade mais próxima, encontra lotação e enfrenta uma longa espera, quando outra unidade, um pouco mais distante, poderia estar mais vazia.

6. **Clima e saúde andam juntos, mas faltam orientações para o dia a dia.** A Defesa Civil avisa sobre chuvas fortes e riscos imediatos, mas faltam orientações de saúde para cada situação de tempo: hidratação no calor e no ar seco, proteção no frio e, depois da chuva, a verificação de água parada, onde nasce o mosquito da dengue.

## Como o Saúde+ responde

| Problema | O que o Saúde+ faz |
| --- | --- |
| Barreira de idioma | App em 5 idiomas, unidades filtradas pelo idioma da equipe com presença confirmada no dia e cartões de comunicação |
| Dúvida sobre onde ir | "Onde devo ir?": perguntas simples que orientam para o SAMU 192, a UPA ou a UBS, sem diagnóstico |
| Informações espalhadas | Todas as unidades num só lugar, com endereço, horário, especialidades, exames, odontologia e Consultório na Rua |
| Notícias difíceis de acompanhar | Notícias de saúde da cidade, publicadas pela secretaria de comunicação, em vários idiomas |
| Sem saber o movimento | Indicador de movimento das UPAs, informado pela recepção, sempre com o horário da atualização |
| Clima e saúde | Alerta de saúde do clima, com o que fazer agora e mais tarde: calor, sol, ar seco, frio, chuva e pós-chuva |

## Para quem

| Para quem | O que o Saúde+ oferece |
|---|---|
| **Cidadãos** | Um só lugar para saber para onde ir, o que cada unidade oferece, como está o movimento das UPAs e as notícias de saúde da cidade. Sem cadastro e sem login. |
| **Estrangeiros** | O site inteiro em 5 idiomas, unidades com profissionais que falam a sua língua **confirmados hoje** e cartões de comunicação para mostrar ao profissional quando ninguém fala a sua língua. |
| **Unidades de saúde** | Um painel simples para confirmar a equipe do dia, informar o movimento (UPAs) e manter horário, telefone e serviços atualizados. |
| **Secretaria de comunicação** | Um painel para publicar notícias de saúde em vários idiomas, ligadas entre si como traduções da mesma notícia. |

## Funcionalidades

- **5 idiomas:** português, inglês, espanhol, francês e crioulo haitiano (Kreyòl ayisyen). O site não usa tradutor automático: todos os textos estão revisáveis na pasta `i18n/`.
- **Onde devo ir?** São 17 perguntas simples (Sim / Não / Não tenho certeza) que orientam para o tipo de serviço: **192**, **UPA** ou **UBS**. A ferramenta nunca dá diagnóstico. Os critérios incluem urgências de dente e o CVV (188), e as respostas não são salvas em lugar nenhum.
- **Unidades de saúde:** lista e detalhe com endereço, telefone, horário, especialidades, exames e serviços. Há filtro por **idioma**, **tipo** e **serviço**, incluindo **odontologia** (UBS com saúde bucal, CEO e UPA com urgência odontológica) e o **Consultório na Rua**, para a população em situação de rua.
- **Disponibilidade diária dos profissionais:** em cada unidade, a seção "Quem fala sua língua" mostra se o profissional está **confirmado hoje**, **não confirmado hoje** ou **ausente hoje**, sempre com o horário da atualização. Os nomes dos profissionais não aparecem.
- **Movimento das UPAs:** 🟢 Baixo, 🟡 Médio ou 🔴 Alto, com "atualizado às HH:MM". A informação vence sozinha (1h30, ou 1 hora quando o movimento é Alto). Com movimento alto, aparece o aviso "venha mesmo assim, casos graves são atendidos primeiro". Nenhuma UPA é escondida.
- **Cartões de comunicação:** frases prontas em português, em letras grandes, com a tradução embaixo; desenho do corpo para apontar onde dói; escala de dor de 0 a 10; seção "Meus direitos". Um toque abre o cartão em tela cheia, e outro lê a frase em voz alta em português.
- **Acessibilidade:** **A+** aumenta letras e botões em 2 níveis. **Ouvir** lê a tela no idioma escolhido. **Preciso de ajuda** oferece 3 opções: ligar 192, falar com a unidade de saúde ou pedir ajuda a um familiar pelo WhatsApp, com uma mensagem pronta na língua da pessoa.
- **Alerta de saúde do clima:** o cartão da tela inicial (dados da Open-Meteo) tem duas partes:
  - **Agora:** temperatura, sensação térmica, como está o tempo e "atualizado às HH:MM", com os alertas que valem neste momento.
  - **Mais tarde hoje:** até 2 alertas das próximas horas, sempre com horário (ex.: "Por volta das 13h: calor de 32°C").

  Cada alerta mostra **uma frase curta** e o link **"Ver orientações"**, que abre a lista completa no idioma da pessoa. Os alertas são:
  - calor e sol forte (sol só de dia);
  - chuva e água parada (dengue, só depois que a chuva para);
  - frio em 2 níveis (fresco e frio), com dicas contra gripe, alerta sobre fogareiro, lembrete da população em situação de rua e o link "Vacina da gripe: veja onde se vacinar";
  - ar seco em 3 níveis (atenção, alerta e emergência).

  Título e cor mudam conforme o caso: "Atenção à saúde agora" (amarelo ou vermelho), "Fique atento mais tarde" (azul claro) ou "Clima de hoje" (neutro).
- **Notícias multilíngues:** vacinação, campanhas, dengue, avisos e horários. Cada notícia tem um link "Esta notícia em outros idiomas". Quando não há tradução, a notícia aparece em português com um aviso.
- **Painel da unidade:** equipe de hoje ("Presente hoje" / "Não atende hoje"), movimento agora (com lembrete de hora em hora e na troca de turno), cadastro de profissionais e dados da unidade.
- **Painel da comunicação:** criar, traduzir, publicar, despublicar e excluir notícias da cidade.
- **PWA com modo offline:** o site pode ser instalado na tela inicial do celular. Os cartões de comunicação e as telas principais funcionam sem internet. Quando o servidor não responde, o site usa os dados de reserva e avisa "Dados de demonstração".

## Como testar em 2 minutos

Abra o [site no ar](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br), escolha um idioma (experimente **Kreyòl ayisyen**) e a Cidade Exemplo. Depois, entre no painel pelo link **"Área da unidade"**, no rodapé, ou direto em [`#/painel/login`](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br/#/painel/login).

| Usuário | Senha | O que testar |
|---|---|---|
| `upa.norte` | `Demo@2026` | Marque 🟡 Médio em "Movimento agora", volte ao site e abra **Unidades de saúde**: a UPA Norte já mostra "Movimento médio · atualizado às…". Em "Equipe de hoje", marque alguém como "Não atende hoje". |
| `comunicacao` | `Demo@2026` | Crie uma notícia, publique, use **"Tradução"** para criar a versão em espanhol e troque o idioma do site para conferir. Depois exclua a notícia de teste. |

> ⚠️ Credenciais **só de demonstração**, com dados fictícios. Antes de qualquer uso real, troque todas as senhas (veja "Usuários de demonstração", mais abaixo).

**Alerta do clima em modo demonstração** (dados simulados, sem chamar a API). Em todos os cenários, o alerta principal aparece em **"Agora"**. Toque em **"Ver orientações"** para abrir a lista completa:

| Link | Cenário | O que aparece |
|---|---|---|
| [`#/inicio?demo-clima=calor`](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br/#/inicio?demo-clima=calor) | 13h, 34°C com sensação de 37°C, UV 11 | **Agora** (vermelho): calor muito forte e sol muito forte |
| [`#/inicio?demo-clima=chuva`](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br/#/inicio?demo-clima=chuva) | 16h, chovendo forte | **Agora** (vermelho): chuva forte. Nas orientações: enxurrada e Defesa Civil 199. Sem alerta de dengue enquanto chove |
| [`#/inicio?demo-clima=pos-chuva`](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br/#/inicio?demo-clima=pos-chuva) | 15h, choveu 12 mm e parou | **Agora:** água parada (dengue) |
| [`#/inicio?demo-clima=frio`](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br/#/inicio?demo-clima=frio) | 21h, 9°C com sensação de 7°C; 6°C mais tarde | **Agora:** frio. Nas orientações: gripe, fogareiro, situação de rua e o link da vacina da gripe (lista de UBS). Nenhum alerta de sol à noite |
| [`#/inicio?demo-clima=seco`](https://anaclaragoulart1797259476625.1430110.meusitehostgator.com.br/#/inicio?demo-clima=seco) | 10h, 30°C, umidade de 15% | **Agora:** ar muito seco, nível **alerta** (7 orientações). **Mais tarde:** sol muito forte por volta das 12h |

Troque o idioma no topo para ver os textos e os horários em cada língua.

**Outros testes rápidos:** responda **Sim** na 1ª pergunta do "Onde devo ir?" (deve aparecer o 192); abra um cartão de comunicação com "Mostrar para o profissional"; toque em **A+** e em **Preciso de ajuda**.

## Tecnologias

- **HTML, CSS e JavaScript puro:** sem frameworks, sem npm e sem etapa de "build".
- **PHP 8 + MySQL:** API das unidades, das notícias e do painel.
- **PWA:** `manifest.json` e service worker (`sw.js`) para instalar no celular e usar sem internet.
- **[Open-Meteo](https://open-meteo.com):** previsão do tempo gratuita, sem chave e sem cadastro.
- **Hospedagem HostGator:** hospedagem compartilhada comum, com cPanel e phpMyAdmin.
- Desenvolvido com apoio de IA (**Claude Code**).

## Segurança e privacidade

- **Dados fictícios:** cidade, unidades, endereços, telefones e profissionais foram inventados.
- **Sem cadastro do cidadão:** nenhum dado pessoal do cidadão é guardado no servidor. O idioma e a cidade escolhidos ficam só no próprio celular, e as respostas do "Onde devo ir?" não são salvas. A previsão do tempo usa as coordenadas da cidade, nunca a localização da pessoa.
- **Senhas com hash:** o painel guarda só o hash (`password_hash` / `password_verify`), nunca a senha.
- **CSRF:** toda ação que altera dados, incluindo o login, exige um token CSRF. O cookie da sessão é HttpOnly, Secure e SameSite=Strict.
- **Limite de tentativas:** 5 erros de login em 15 minutos bloqueiam o usuário por 15 minutos, e 20 erros do mesmo IP bloqueiam o IP.
- **Cada unidade só altera os próprios dados:** a unidade vem da sessão, e o servidor confere tudo a cada pedido. O perfil "comunicação" não acessa unidades, e as unidades não acessam notícias.
- **Nomes de profissionais fora da API pública:** o nome é opcional, fica só no painel e nunca aparece no site.
- **Outras proteções:** PDO com prepared statements, validação de todos os campos, `api/config.php` fora do Git e arquivos internos bloqueados pelo `.htaccess`.

## Aviso

> **O Saúde+ orienta, mas não substitui um profissional de saúde.** Em emergência, ligue **192 (SAMU)**.

## Limitações conhecidas e próximos passos

- **Traduções:** precisam ser revisadas por falantes nativos, principalmente as do crioulo haitiano.
- **Critérios de saúde:** os critérios do "Onde devo ir?" ([`assets/js/triagem.js`](assets/js/triagem.js)) e as regras do clima ([`assets/js/clima.js`](assets/js/clima.js)) precisam ser validados por profissionais de saúde. Os dois arquivos estão comentados para essa revisão.
- **Movimento das UPAs:** hoje a recepção informa o movimento manualmente. O próximo passo é calcular o movimento automaticamente a partir das senhas digitais.
- **Notificações no celular** sobre campanhas, alertas e notícias.
- **Lista de unidades a partir do CNES** (Cadastro Nacional de Estabelecimentos de Saúde), em vez do cadastro manual.
- **Cuidados por fase da vida:** gestantes, bebês, crianças e idosos.
- **Troca de senha pelo próprio painel.** Hoje a troca é feita pelo phpMyAdmin.

---

## Instalação e documentação técnica

Esta parte é para quem vai instalar ou manter o Saúde+.

### Instalar o banco de dados (HostGator)

1. Entre no **cPanel** da HostGator.
2. Abra **"Bancos de dados MySQL"** (MySQL® Databases):
   - Em **"Criar novo banco de dados"**, digite `saudemais`. O nome final fica parecido com `seuusuario_saudemais`.
   - Em **"Adicionar novo usuário"**, crie um usuário (ex.: `seuusuario_saude`) com uma senha forte. **Anote a senha.**
   - Em **"Adicionar usuário ao banco de dados"**, ligue o usuário ao banco e marque **"Todos os privilégios"**.
3. Volte ao cPanel e abra o **phpMyAdmin**.
4. Clique no banco `seuusuario_saudemais` na coluna da esquerda.
5. Vá na aba **Importar** → escolha o arquivo **`sql/schema.sql`** → clique em **Executar**.
6. Repita o passo 5 com o arquivo **`sql/seed.sql`**.
7. Pronto: na aba **Estrutura** devem aparecer as tabelas `idiomas`, `unidades`, `servicos`, `unidade_servico`, `profissionais`, `profissional_idioma`, `usuarios_painel`, `tentativas_login` e `noticias`.

> 🔁 **Já tinha instalado uma versão anterior?** Importe de novo o `schema.sql` e depois o `seed.sql`. Esta versão mudou a tabela `noticias` (categoria, cidade, rascunho) e a `usuarios_painel` (perfil `comunicacao`, coluna `cidade_id`), e trouxe as 4 notícias e o usuário `comunicacao`.

> ⚠️ Importar o `schema.sql` de novo **apaga todos os dados** do Saúde+ e recria as tabelas vazias.

#### Tabelas

| Tabela | Para que serve |
|---|---|
| `idiomas` | Idiomas disponíveis (pt, en, es, fr, ht) |
| `unidades` | UBS, UPAs e hospital: endereço, telefone, horário |
| `servicos` | Especialidades, exames e serviços (vacinação, farmácia…) |
| `unidade_servico` | Qual unidade oferece qual serviço |
| `profissionais` | Equipe de cada unidade: função e turno |
| `profissional_idioma` | Idiomas que cada profissional fala |
| `noticias` | Notícias: categoria, data, rascunho/publicada, cidade; as traduções da mesma notícia têm o mesmo `grupo_id` |
| `usuarios_painel` | Login no painel: 1 usuário por unidade (perfil `unidade`) e o da comunicação (perfil `comunicacao`); senha guardada só como hash |
| `tentativas_login` | Erros de login recentes (para o bloqueio de 15 minutos) |


### Publicar na HostGator

1. **Configure o banco:** copie `api/config.example.php` para um arquivo novo chamado **`api/config.php`** e preencha com o nome do banco, o usuário e a senha criados acima.
2. No cPanel, abra o **Gerenciador de Arquivos**.
3. Entre na pasta **`public_html`**. Se quiser o site num endereço como `seudominio.com/saude`, crie uma subpasta.
4. Envie **todos os arquivos e pastas** do projeto, incluindo o `.htaccess` e o seu `api/config.php`.
   - Dica: compacte o projeto em `.zip`, envie o zip e use **"Extrair"** no próprio Gerenciador.
   - O `.htaccess` começa com ponto e pode ficar escondido. No Gerenciador, ative **Configurações → "Mostrar arquivos ocultos"**.
5. Confira se o PHP está na versão 8: cPanel → **"Selecionar versão do PHP"** (ou **MultiPHP Manager**).
6. Ative o **SSL (https)**, gratuito na HostGator: cPanel → **SSL/TLS Status** → AutoSSL. **O PWA só pode ser instalado com https.**
   - O `.htaccess` manda automaticamente quem abre `http://` para `https://`, mantendo o caminho, o `?…` e o `#/…`.
   - A pasta `api/` usa o código 308, para um envio de dados (POST) não se perder no caminho.
   - ⚠️ **Ative o SSL antes de enviar o `.htaccess`.** Sem certificado, o redirecionamento leva para um endereço https que não abre. Se o site parar de abrir por isso, apague temporariamente o bloco `<IfModule mod_rewrite.c>` do `.htaccess`.

#### Testar depois de publicar

- Site: `https://seudominio.com/` → deve abrir a tela de idiomas.
- API: `https://seudominio.com/api/unidades.php` → deve mostrar um texto em JSON com 10 unidades.
- Filtro por idioma: `https://seudominio.com/api/unidades.php?idioma=ht` → só unidades com alguém que fala crioulo haitiano.
- Filtro por tipo: `.../api/unidades.php?tipo=upa` (tipos: `ubs`, `upa`, `hospital`, `ceo`, `consultorio_rua`)
- https: abra `http://seudominio.com/#/unidades` (com **http**). O navegador deve ir sozinho para `https://seudominio.com/#/unidades`, já na lista de unidades.
- Segurança: `https://seudominio.com/sql/schema.sql` e `https://seudominio.com/api/auth.php` devem dar **erro 404** (bloqueados pelo `.htaccess`).
- Movimento: em `.../api/unidades.php?tipo=upa`, cada UPA traz `"movimento"` com `nivel`, `em` (ex.: `"2026-12-18T14:20:00-03:00"`) e `minutos_atras`. No começo da resposta, `"gerado_em"` mostra o horário do servidor: confira se é o horário de Brasília.
- Notícias: `.../api/noticias.php?cidade=cidade-exemplo` → 20 itens (4 notícias × 5 idiomas).

**Testar o painel (na HostGator, com https):**

1. No rodapé do site, toque em **"Área da unidade"** e entre com `upa.norte` / `Demo@2026`.
2. **Equipe de hoje:** toque em "Não atende hoje" num profissional. Em outra aba do navegador, abra a UPA Norte no site: a situação dessa pessoa já aparece atualizada.
3. **Movimento agora:** toque em 🟡 Médio. Toque no logo **Saúde+** (no topo) e abra **Unidades de saúde**: a UPA Norte mostra na hora "Movimento médio · atualizado às …" (sem aviso de "Dados de demonstração"). Uma hora depois, o lembrete "Atualize o movimento da unidade" aparece no topo do painel.
4. **Profissionais:** cadastre alguém com o idioma Kreyòl e depois remova.
5. **Bloqueio:** saia e erre a senha 5 vezes. Na 6ª tentativa, mesmo com a senha certa, deve aparecer "Muitas tentativas erradas…".
6. Entre com `ubs.centro`: a aba "Movimento agora" não aparece. Abra `#/painel/noticias`: o painel volta para "Equipe de hoje" (unidade não acessa notícias).
7. **Notícias:** saia e entre com `comunicacao` / `Demo@2026`. Só aparece a aba **Notícias**. Crie uma notícia em português **sem** marcar "Publicar": ela não aparece no site. Depois toque em **Publicar** e confira em `#/noticias`. Use **Tradução** para criar a versão em espanhol, troque o idioma do site para Español e veja a notícia traduzida. Por fim, **Exclua** a notícia de teste.

**Se o site mostrar "Dados de demonstração (sem conexão com o servidor)" na HostGator:** a API falhou. Abra `https://seudominio.com/api/unidades.php` no navegador e veja o que aparece. Também dá para abrir F12 → Console: a mensagem `[Saúde+] API indisponível (…)` diz o motivo.

Se a API mostrar `"Erro ao consultar o banco de dados"`, coloque `'debug' => true` no `config.php` para ver o detalhe. **Depois volte para `false`.**

#### Ao publicar uma versão nova

Faça **as duas trocas**, sempre com o mesmo número:

1. No `sw.js`, aumente `CACHE_VERSION` (hoje: `'v13'` → `'v14'`, e assim por diante).
2. No `index.html`, troque todos os `?v=13` por `?v=14` (use "buscar e substituir"). São 16: o CSS e os 15 arquivos JS.

**Por que o `?v=`:** a HostGator tem um **Cloudflare** na frente do site, que guarda os `.js` e o `.css` por horas e ignora o `no-cache` do `.htaccess`. Limpar o cache do celular não resolve, porque a cópia velha está no Cloudflare. Com um endereço novo a cada versão (`app.js?v=14`), o Cloudflare é obrigado a buscar o arquivo novo. O `index.html` e os `.json` não passam pelo cache do Cloudflare.

Com isso, os celulares buscam os arquivos novos **sozinhos**:

1. A cada abertura do site, e quando o app volta para a frente, o site confere se há um `sw.js` novo.
2. A versão nova se instala sem esperar (`skipWaiting`), assume as abas abertas (`clients.claim`) e apaga o cache antigo.
3. A página recarrega **uma vez** sozinha. No painel, ela espera a próxima troca de tela, para não perder o que está sendo digitado.

O `.htaccess` manda `no-cache` para `index.html`, `sw.js`, JS, CSS e JSON, então o navegador sempre confere se há versão nova.

Para conferir depois de publicar: abra `https://seudominio.com/sw.js` e veja se o `CACHE_VERSION` é o novo. Depois, no código-fonte da página (Ctrl+U), veja se os scripts terminam com o `?v=` novo.

### Testar no computador (só as telas)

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

**O que testar no movimento e no painel (no computador):**

1. Em **Unidades de saúde**, filtre o tipo **UPA**. Deve aparecer:
   - na UPA Norte, "🟢 Movimento baixo · atualizado às…";
   - na UPA Sul, "🔴 Movimento alto · atualizado às…", com o aviso para vir mesmo assim.

   Na reserva, os horários são calculados na hora: 25 e 40 minutos atrás.
2. No "Onde devo ir?", responda **Sim** na 1ª pergunta. O resultado 192 **não** mostra movimento.
3. Toque em **"Área da unidade"** no rodapé. Sem PHP, o painel explica que só funciona na hospedagem. Para testar o painel de verdade, siga "Testar o painel", mais abaixo.

**O que testar no alerta do clima (no computador):**

1. Abra `#/inicio`. Com internet, o cartão do clima aparece no topo com a previsão real de hoje e "Previsão: Open-Meteo" no rodapé.
2. Abra `#/inicio?demo-clima=calor`, depois `chuva`, `pos-chuva`, `frio` e `seco`. Confira as partes "Agora" e "Mais tarde hoje". Troque o idioma e confira os textos.
3. Desligue a internet (F12 → Network → Offline), apague `saudemais.clima.v2` no Local Storage e abra `#/inicio` de novo: o cartão não aparece e o resto da tela funciona.

**O que testar nas notícias (no computador):**

1. Na tela inicial, abaixo do clima, aparece "Notícia mais recente" (a da UPA Norte). Como não há PHP, aparece também "Dados de demonstração (sem conexão com o servidor)".
2. Toque em **Notícias**: 4 notícias, da mais recente para a mais antiga.
3. Abra uma notícia e use **"Esta notícia em outros idiomas"**. Troque o idioma do site e veja a lista mudar.

**Para voltar à primeira tela** durante os testes, abra as ferramentas do navegador (F12) → **Application** (ou **Armazenamento**) → **Local Storage** → apague `saudemais.idioma` e `saudemais.cidade`.

### Referência técnica

#### Idiomas

| Código | Idioma |
|---|---|
| `pt` | Português |
| `en` | English |
| `es` | Español |
| `fr` | Français |
| `ht` | Kreyòl ayisyen (crioulo haitiano) |

Todos os textos da tela ficam na pasta `i18n/`, um arquivo por idioma. Para corrigir uma tradução, edite o arquivo do idioma. **As chaves (o texto à esquerda dos dois-pontos) devem ser iguais em todos os arquivos.**

#### Estrutura de pastas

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
│       ├── comum.js      Cabeçalho "← Título" das telas internas
│       ├── cidades.js    Lista de estados e cidades (com as coordenadas usadas na previsão do tempo)
│       ├── dados.js      Busca as unidades (API ou reserva) e o aviso "Dados de demonstração"
│       ├── movimento.js  Indicador "Movimento agora" das UPAs (validade e textos)
│       ├── clima.js      REGRAS do alerta de saúde do clima (para revisão da secretaria)
│       ├── noticias.js   Notícias de saúde: lista, notícia e destaque na tela inicial
│       ├── unidades.js   Telas de lista e detalhe das unidades
│       ├── triagem.js    CRITÉRIOS do "Onde devo ir?" (para revisão profissional)
│       ├── onde-ir.js    Tela do "Onde devo ir?" (perguntas e resultados)
│       ├── voz.js        Leitura em voz alta (speechSynthesis)
│       ├── acessibilidade.js  A+, "Ouvir esta tela" e "Preciso de ajuda"
│       ├── cartoes.js    Cartões de comunicação
│       ├── painel.js     Painel (login; unidades: equipe, movimento, cadastros; comunicação: notícias)
│       └── app.js        Navegação entre telas
├── i18n/                 Textos em cada idioma (pt, en, es, fr, ht) + idiomas.json
├── data/
│   ├── unidades.json     Reserva com os mesmos dados do seed.sql (usada sem PHP)
│   └── noticias.json     Reserva das notícias, com os mesmos dados do seed.sql
├── icons/                Ícones do app
├── api/
│   ├── config.example.php  Modelo das credenciais do banco
│   ├── db.php              Conexão com o banco (PDO) — interno
│   ├── auth.php            Sessão, login, CSRF e validação do painel — interno
│   ├── unidades.php        Lista de unidades em JSON (pública)
│   ├── noticias.php        Notícias PUBLICADAS da cidade em JSON (pública)
│   ├── sessao.php          Situação da sessão do painel + token CSRF
│   ├── login.php           Entrar no painel
│   ├── logout.php          Sair do painel
│   └── painel/
│       ├── profissionais.php  Listar, cadastrar, editar e remover profissionais
│       ├── presenca.php       "Presente hoje" / "Não atende hoje"
│       ├── movimento.php      Movimento agora (só UPAs)
│       ├── unidade.php        Horário, telefone e serviços da unidade
│       └── noticias.php       Notícias: criar, editar, publicar, excluir (só perfil comunicação)
└── sql/
    ├── schema.sql        Cria as tabelas
    └── seed.sql          Dados de exemplo (fictícios)
```

#### Telas

As telas usam endereços com `#`, por exemplo `#/boas-vindas`, `#/cidade` e `#/inicio`. Assim, atualizar a página ou abrir um link direto nunca dá erro 404.

| Endereço | Tela |
|---|---|
| `#/boas-vindas` | Escolha do idioma |
| `#/cidade` | Escolha do estado e da cidade |
| `#/inicio` | Início da cidade: alerta de saúde do clima, notícia mais recente e atalhos |
| `#/unidades` | Lista de unidades com filtros (ex.: `#/unidades?idioma=es&servico=odontologia`) |
| `#/unidade/3` | Detalhe da unidade número 3 |
| `#/onde-ir` | "Onde devo ir?" (perguntas e resultado na mesma tela) |
| `#/cartoes` | Cartões de comunicação |
| `#/noticias` | Notícias de saúde da cidade |
| `#/noticia/16` | Notícia número 16, com "Esta notícia em outros idiomas" |
| `#/painel/login` | Login do painel (link "Área da unidade" no rodapé) |
| `#/painel` | Painel. Unidades: equipe de hoje, `#/painel/movimento`, `#/painel/profissionais`, `#/painel/unidade`. Comunicação: notícias (`#/painel/noticias`) |

#### "Onde devo ir?"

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

#### Disponibilidade diária dos profissionais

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

#### Unidades de saúde

- **Lista:** cada card mostra nome, tipo, bairro, horário e as siglas dos idiomas falados pela equipe. Quando alguém na unidade fala o idioma escolhido no site, aparece um selo verde, por exemplo **"Pale kreyòl"**, e essas unidades vêm primeiro.
- **Filtros:** uma linha de "pílulas" que rola para o lado: **🌐 idioma** (começa no idioma do site), **Tipo**, **Serviço** e **Limpar** (só aparece com algum filtro ativo). Ao tocar, abre a lista de opções do próprio celular. A pílula mostra o valor escolhido (ex.: "🌐 English") e fica roxa quando o filtro está ativo. Os filtros ficam guardados no endereço. Assim, ao voltar do detalhe, a lista continua filtrada.
- **Detalhe:** endereço, telefone (toque para ligar), horário, especialidades, exames, outros serviços e a seção **"Quem fala sua língua"**, com os profissionais (função e turno) agrupados por idioma. O idioma da pessoa aparece primeiro. Os nomes dos profissionais não são mostrados.

#### De onde vêm os dados

1. O site tenta primeiro **`api/unidades.php`**, que lê o MySQL.
2. Se a API não responder, por exemplo no Live Server (que não roda PHP) ou sem internet, o site usa **`data/unidades.json`** como reserva. Nesse caso aparece um aviso discreto: **"Dados de demonstração (sem conexão com o servidor)"**, na lista, no detalhe, nos resultados do "Onde devo ir?" e nas notícias.
3. O console do navegador (F12 → Console) mostra qual fonte foi usada **e por quê**:
   - `[Saúde+] Unidades carregadas da API…`, ou
   - `[Saúde+] API indisponível (motivo). Usando a reserva data/unidades.json — os dados NÃO são os do banco.` O motivo pode ser, por exemplo, `HTTP 500: Erro ao consultar o banco de dados`, `a resposta não é JSON` (o PHP não rodou, ou um aviso do PHP saiu no meio) ou `demorou mais de 10 s`.

**Dados sempre frescos (movimento e equipe):**

- Cada vez que a pessoa abre ou volta para a lista ou o detalhe das unidades, o site busca os dados de novo. A memória do navegador só vale 15 segundos (para não repetir a busca ao trocar um filtro).
- Depois de gravar algo no painel (movimento, equipe…), a próxima tela do site já busca os dados novos.
- A API **nunca** vem de cache: o pedido usa `cache: 'no-store'`, o PHP e o `.htaccess` mandam `Cache-Control: no-store`, e o service worker não mexe na pasta `api/`.
- **Fuso horário:** o PHP usa `America/Sao_Paulo` e o MySQL usa `-03:00` (horário de Brasília) em toda conexão. As datas saem em ISO 8601 com fuso, por exemplo `2026-12-18T14:20:00-03:00`. "Hoje" e "aberta agora" usam o horário de Brasília, mesmo num celular configurado em outro fuso. O movimento usa os minutos calculados pelo banco, sem depender do relógio do celular.

> ⚠️ O `data/unidades.json` e o `data/noticias.json` têm **os mesmos dados do `sql/seed.sql`**. Se você mudar um, mude o outro também.

#### Códigos e traduções

**Verificação automática:** ao carregar um idioma, o site compara o arquivo com o `pt.json` e lista no console (F12) as chaves que faltam, por exemplo "[Saúde+] Faltam 2 tradução(ões) em i18n/ht.json: …". A seção `painel` fica só em português, de propósito.

Especialidades, exames, serviços, tipos de unidade, turnos, funções e dias da semana são guardados no banco como **códigos** (ex.: `pediatria`, `raio_x`, `manha`, `seg_sex`). O site mostra o nome traduzido que está nos arquivos `i18n/`:

| No banco | Seção no arquivo de idioma |
|---|---|
| `servicos.codigo` (ex.: `raio_x`) | `"servicos"` |
| `unidades.tipo` (`ubs`, `upa`, `hospital`, `ceo`, `consultorio_rua`) | `"tipos"` |
| `unidades.dias_funcionamento` (`seg_sex`…) | `"dias"` |
| `profissionais.funcao` (ex.: `agente_saude`) | `"funcoes"` |
| `profissionais.turno` (`manha`, `tarde`, `noite`, `integral`) | `"turnos"` |

**Para criar um serviço novo**, cadastre o código no banco e acrescente a tradução nos 5 arquivos de idioma.


#### Unidades: tipos e filtros

| Tipo (código) | O que é |
|---|---|
| `ubs` | Posto de saúde: consultas, vacinas, exames. 3 delas têm saúde bucal (dentista) |
| `upa` | Pronto atendimento 24h. A UPA Norte tem urgência odontológica |
| `hospital` | Casos graves e internação |
| `ceo` | Centro de Especialidades Odontológicas: canal, gengiva, prótese, cirurgia oral, atendimento a pessoas com deficiência |
| `consultorio_rua` | Consultório na Rua: equipe para a população em situação de rua, **sem endereço fixo** |

Na lista há três filtros: **idioma**, **tipo** e **serviço**. Por enquanto, o serviço tem só a opção "Odontologia".

Quando o filtro de serviço está ligado, o idioma vale **só para os profissionais desse serviço**. Exemplo: "Odontologia" + "Español" mostra as unidades com **dentista (ou auxiliar de saúde bucal) que fala espanhol**.

#### Cartões de comunicação (`#/cartoes`)

Servem para quando ninguém na unidade fala a língua da pessoa: ela mostra a tela do celular ao profissional.

- **Frases fixas:** estão nos arquivos `i18n/`, seção `cartoes.frases`. O site **não usa tradutor automático**.
- **Como cada cartão aparece:** a frase em **português, em letras grandes**, para o profissional ler, e embaixo, menor, na língua da pessoa. Nas **respostas do profissional** é o contrário: a língua do paciente fica em destaque.
- **"Mostrar para o profissional":** abre o cartão em tela cheia: fundo claro e opaco em toda a área acima da barra do 192, frase centralizada e com letras bem grandes. A página de trás não rola enquanto o cartão está aberto.
- **Tradução faltando:** se o site está em português, aparece só a frase em PT. Se faltar a tradução de uma frase, o cartão mostra só o português (nunca "null" ou o nome da chave) e o console (F12) avisa qual chave falta.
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

#### Cabeçalho compacto

O cabeçalho tem no máximo uns 108px de altura num celular de 375px de largura.

- **Linha 1:** logo "Saúde+" e o seletor de idioma compacto (globo + sigla, ex.: "PT"). Ao tocar, abre a lista com os nomes completos dos idiomas.
- **Linha 2:** **A+**, **Ouvir** e **Ajuda**, na mesma linha e com a mesma largura.
  - Em telas com menos de 360px, aparecem só os ícones. O nome completo continua disponível para leitores de tela.
  - Ao rolar a página para baixo, a linha 2 se esconde atrás da linha 1. Ao rolar para cima, ela volta.
- **Barra do 192:** continua sempre visível.
- **Tamanho fixo:** as medidas do cabeçalho são em px, de propósito. O A+ aumenta o conteúdo, não o cabeçalho.

#### Acessibilidade (cabeçalho de todas as telas)

- **A+:** aumenta letras e botões em 2 níveis. A escolha fica salva no navegador.
  - O botão mostra o que o próximo toque faz: **"A+"** no normal, **"A++"** no nível 1 e **"A"** (voltar ao normal) no nível 2.
  - Fica destacado em branco enquanto o aumento está ativo.
- **Ouvir esta tela:** lê o texto da tela no idioma escolhido.
  - Se o celular não tiver voz para o idioma (o crioulo haitiano quase nunca tem), o botão some e aparece um aviso discreto.
- **Preciso de ajuda** (amarelo, diferente do botão vermelho do 192). Abre 3 opções:
  1. **É uma emergência:** liga para o 192.
  2. **Falar com a minha unidade de saúde:** mostra cada unidade com horário e "aberta/fechada agora" e, depois, o botão de ligar.
  3. **Pedir ajuda a um familiar:** abre o WhatsApp (`https://wa.me/?text=…`) com uma mensagem pronta na língua da pessoa: "Preciso de ajuda com a minha saúde. Pode me ligar?"

#### Movimento agora (só UPAs)

A UPA informa no painel se o movimento está 🟢 **Baixo**, 🟡 **Médio** ou 🔴 **Alto**. O site do cidadão mostra:

| Situação | O que aparece |
|---|---|
| Baixo ou Médio, registrado há **até 1h30** | "🟢 Movimento baixo · atualizado às 14:20" (ou médio) |
| Alto, registrado há **até 1 hora** | "🔴 Movimento alto · atualizado às 14:20" + aviso fixo: "Se você precisa de atendimento, venha mesmo assim. Casos graves são atendidos primeiro. Em emergência, ligue 192." |
| Vencido ou nunca informado | "⚪ Sem informação recente sobre o movimento" (sem cor) |

- Ao lado do status aparece sempre "atualizado às HH:MM" (horário do registro).
- Por que 1h30? A recepção atualiza **de hora em hora**; a meia hora a mais dá folga para um atraso. Alto vale no máximo 1 hora, para não afastar ninguém com uma informação velha.
- Sempre aparecem cor, ícone e palavra juntos, para quem não distingue cores.
- **Onde aparece:** na lista de unidades, no detalhe da UPA e nos resultados **UPA** e **Urgente** do "Onde devo ir?". **Nunca** no resultado 192.
- **Ordem das UPAs:**
  1. Primeiro as que têm alguém que fala o idioma da pessoa, confirmado hoje.
  2. Entre as empatadas, as de movimento mais baixo ("sem informação" fica entre Médio e Alto).
  3. **Nenhuma UPA é escondida** por causa do movimento.
- A validade é conferida no próprio site (`assets/js/movimento.js`). O servidor manda há quantos minutos foi o registro, para não depender do relógio do celular.

#### Painel das unidades (`#/painel`)

Usado **só pelas equipes** (das unidades e da secretaria de comunicação). O cidadão continua sem cadastro e sem login. Cada usuário tem um **perfil**:

- **unidade:** vê só as abas da sua unidade (abaixo). Não acessa notícias.
- **comunicacao:** vê só a aba **Notícias** (veja "Notícias de saúde"). Não acessa nenhuma unidade.

Quem confere o perfil é o **servidor**, a cada pedido: se alguém tentar usar a área do outro perfil, a API responde 403 e nada é gravado. O painel fica em português; os textos estão em `i18n/pt.json`, na seção `painel`, prontos para tradução.

| Aba | O que faz |
|---|---|
| **Equipe de hoje** | Cada profissional tem os botões grandes **"Presente hoje"** e **"Não atende hoje"**. Cada toque já grava (`presente_hoje` e `atualizado_em`). **"Confirmar equipe de hoje"** grava todos de uma vez. Quem ainda não foi confirmado hoje aparece com a última marcação como sugestão (borda tracejada). |
| **Movimento agora** | Só nas UPAs. Três botões grandes 🟢 Baixo / 🟡 Médio / 🔴 Alto. Mostra o último registro e até quando ele aparece no site. |
| **Profissionais** | Cadastrar, editar e remover: função, turno e idiomas. O nome é opcional e **nunca** aparece no site nem na API pública. |
| **Dados da unidade** | Telefone, dias e horário de funcionamento (ou 24 horas) e serviços oferecidos. |

Nas trocas de turno (**7h, 13h e 19h**), aparece no topo, de 30 minutos antes até 1 hora depois: "Troca de turno: Atualize a equipe e o movimento de agora."

**Lembrete de movimento de hora em hora (só UPAs):** se a última atualização do movimento tiver **mais de 1 hora** (ou se nunca foi informada), aparece no topo do painel "⏱️ Atualize o movimento da unidade", com o horário da última atualização e os três botões 🟢 Baixo / 🟡 Médio / 🔴 Alto. Um toque grava e o lembrete some. A tela confere isso sozinha a cada minuto. Na aba "Movimento agora" o lembrete não aparece, porque os botões já estão lá; em vez disso ela avisa "Já passou 1 hora desde a última atualização".

#### Notícias de saúde (`#/noticias`)

**Para o cidadão:**

- **Lista (`#/noticias`):** notícias da cidade, da mais recente para a mais antiga. Cada uma mostra ícone e categoria (💉 Vacinação, 📣 Campanhas, 🦟 Dengue, ℹ️ Avisos, 🕒 Horários), data, título e resumo.
- **Notícia (`#/noticia/ID`):** texto completo e a seção **"Esta notícia em outros idiomas"**, com links para as versões que existem (todas as traduções da mesma notícia têm o mesmo `grupo_id`).
- **Idioma:** a notícia aparece no idioma escolhido no site. Se não houver tradução, aparece em português com o aviso **"Disponível apenas em português"**.
- **Tela inicial:** a notícia mais recente aparece logo abaixo do cartão do clima.
- **Dados:** `api/noticias.php?cidade=cidade-exemplo` traz **só as publicadas** daquela cidade. Sem conexão, o site usa `data/noticias.json` (mesmos dados do seed) e mostra "Dados de demonstração".
- O seed traz 4 notícias fictícias, cada uma nos 5 idiomas: campanha de vacinação contra a gripe, mutirão contra a dengue, horário das UBS nas festas de fim de ano e a nova sala de atendimento infantil da UPA Norte.

**Para a secretaria de comunicação (no painel):** entre com o usuário `comunicacao` (perfil comunicação). Aparece só a aba **Notícias**:

- **Nova notícia:** idioma, "Versão de", categoria, data, título, resumo e texto. Marque **"Publicar no site"** para ela aparecer; sem marcar, fica como **rascunho** (só no painel).
- **Traduções:** em "Versão de", escolha a notícia original. Assim as duas ficam ligadas (mesmo `grupo_id`) e o site mostra "Esta notícia em outros idiomas". O botão **"Tradução"** de cada notícia já faz isso e sugere o idioma que falta. Cada notícia tem no máximo uma versão por idioma.
- **Editar**, **Publicar / Despublicar** e **Excluir** (pede confirmação) em cada versão.
- **Segurança:** a mesma do painel (sessão, CSRF, validação de todos os campos, PDO). A cidade vem da sessão do usuário: ele só vê e altera as notícias da sua cidade. Título até 200 caracteres, resumo até 400, texto até 10.000.

#### Alerta de saúde do clima (`#/inicio`)

No topo da tela inicial aparece um cartão com o tempo de agora e os alertas de saúde das próximas horas.

- **De onde vem:** API gratuita [Open-Meteo](https://open-meteo.com) (sem chave e sem cadastro). Quem busca é o **próprio navegador**, usando as coordenadas da cidade em `assets/js/cidades.js`. Para a Cidade Exemplo usamos coordenadas da região de Belo Horizonte (`lat: -19.92, lon: -43.94`). O PHP não participa.
- **O que é pedido:**
  - `current`: temperatura, sensação térmica, umidade, chuva, código do tempo e se é dia (`is_day`).
  - `hourly` das **últimas 6 horas** e das **próximas 12 horas**: temperatura, índice UV, chuva, chance de chuva e umidade.
  - Fuso `America/Sao_Paulo`.
- **Guardado por 15 minutos** no navegador (localStorage, chave `saudemais.clima.v2`). Nesse tempo, voltar à tela não faz nova busca. A chave antiga `saudemais.clima` é apagada.
- **Se a API falhar** (sem internet, erro, resposta estranha ou demora de mais de 6 segundos), o cartão simplesmente **não aparece**. O resto da tela funciona normalmente.
- **O cartão tem duas partes:**
  - **Agora:** ícone e descrição do tempo (pelo `weather_code`), temperatura, sensação térmica, "atualizado às HH:MM" e os alertas que valem agora. Sem alertas: "Sem alertas de saúde do clima agora."
  - **Mais tarde hoje:** no máximo 2 alertas, os mais importantes, sempre com o horário aproximado (ex.: "Por volta das 13h: 32°C…"). Entram só as próximas 12 horas, sem passar da meia-noite. Um alerta que já vale agora não se repete aqui.
- **Cada alerta:** uma frase curta e o botão **"Ver orientações"**, que abre e fecha a lista completa daquele alerta (3 a 5 itens; o ar seco tem 7).
- **Título e cor (sempre com texto, nunca só a cor):**

  | Situação | Título | Cor |
  |---|---|---|
  | Algum alerta **agora** | "Atenção à saúde agora" | amarelo; **vermelho** se for calor muito forte, chuva forte ou ar seco de emergência |
  | Alertas **só mais tarde** | "Fique atento mais tarde" | azul claro |
  | Nenhum alerta | "Clima de hoje" | neutro (branco) |

  No rodapé: "Previsão: Open-Meteo".
- **Textos nos 5 idiomas:** `i18n/*.json`, seção `clima`:
  - `alertas_agora` e `alertas_depois`: as frases curtas;
  - `orientacoes`: os itens das listas;
  - `tempo`: a descrição do tempo.

**Regras** (ficam em `assets/js/clima.js`, comentadas para revisão da secretaria de saúde):
- `REGRAS`: os números;
- `NIVEIS`: a ordem de importância e a cor;
- `ORIENTACOES`: quais orientações cada alerta mostra;
- `avaliar()`: a lógica.

Um alerta que já vale agora só se repete em "Mais tarde hoje" se o **nível piorar**. Por exemplo: fresco agora e frio às 23h.

| Situação | Níveis | "Agora" quando | "Mais tarde hoje" quando |
|---|---|---|---|
| Calor | calor (≥ 32°C); calor muito forte (≥ 35°C, vermelho) | temperatura **ou** sensação atual no limite | alguma hora chega ao limite. Mostra o horário do **pico** |
| Sol forte (UV) | UV ≥ 8 | **só de dia**: UV da hora atual | só de dia: a primeira hora em que o UV passa de 8. **À noite, nenhum alerta de sol** |
| Chuva | chuva; chuva forte (agora + próximas horas ≥ 30 mm, vermelho) | está chovendo agora (`precipitation` > 0) | chance de chuva ≥ 70% numa das próximas horas |
| Água parada (dengue) | — | **somente** se choveu ≥ 2 mm nas últimas 6 horas **e** não está chovendo agora | não se aplica (chuva só prevista não gera alerta de dengue) |
| Frio | fresco (≤ 15°C); frio (≤ 10°C) | temperatura **ou** sensação atual no limite | a hora mais fria chega ao limite |
| Ar seco | atenção (21% a 30%); alerta (12% a 20%); emergência (abaixo de 12%, vermelho) | umidade atual no limite | a hora mais seca chega ao limite |

**Orientações de cada alerta** ("Ver orientações"):

| Alerta | Orientações |
|---|---|
| Calor | beber água mesmo sem sede; roupas leves e claras; evitar o sol das 10h às 16h; atenção a idosos, bebês e quem trabalha na rua; sinais de insolação → procurar atendimento |
| Sol forte | protetor solar, reaplicar a cada 2 horas; chapéu ou boné; óculos escuros; sombra |
| Chuva | evitar áreas alagadas; não atravessar enxurrada; longe de fios caídos; chão escorregadio; Defesa Civil 199 |
| Água parada | conferir vasos, pneus, calhas e quintal; caixa d'água tampada; areia nos pratinhos; sintomas de dengue → UBS |
| Fresco | agasalho; ambientes ventilados; levar agasalho se for sair mais tarde |
| Frio | agasalhar idosos, bebês e crianças; gripe e resfriado (lavar as mãos, cobrir a boca, máscara com sintomas); não usar fogareiro ou braseiro em ambiente fechado; situação de rua → assistência social; link **"Vacina da gripe: veja onde se vacinar"** (lista de UBS) |
| Ar seco | água mesmo sem sede; soro fisiológico nos olhos e no nariz; hidratante e protetor labial; evitar banhos muito quentes e demorados; evitar exercícios ao ar livre das 10h às 16h; bacia com água ou toalha molhada no quarto; atenção a crianças, idosos e quem tem asma ou bronquite. **Emergência:** primeiro e em destaque, "evite atividades ao ar livre" e "se houver falta de ar, procure atendimento" |

**Modo demonstração (para a apresentação):** acrescente `?demo-clima=` ao endereço da tela inicial. O cartão usa dados simulados (e avisa "Demonstração (dados simulados)"), sem chamar a API:

| Endereço | Simula | Resultado |
|---|---|---|
| `#/inicio?demo-clima=calor` | 13h, 34°C, sensação de 37°C, UV 11 | Agora (vermelho): calor muito forte e sol forte |
| `#/inicio?demo-clima=chuva` | 16h, chovendo forte | Agora (vermelho): chuva forte. Sem dengue enquanto chove |
| `#/inicio?demo-clima=pos-chuva` | 15h, choveu 12 mm e parou | Agora: água parada (dengue) |
| `#/inicio?demo-clima=frio` | 21h (noite), 9°C, sensação de 7°C; 6°C mais tarde | Agora: frio (mesmo nível mais tarde, não repete). Nenhum alerta de sol |
| `#/inicio?demo-clima=seco` | 10h, 30°C, umidade de 15% | Agora: ar seco nível alerta. Mais tarde: sol forte às 12h |

Também funciona antes do `#`, por exemplo `https://seu-site/?demo-clima=frio#/inicio`.

#### Usuários de demonstração

> ⚠️ **CREDENCIAIS SÓ DE DEMONSTRAÇÃO.** Elas estão escritas neste README, que é público. Antes de usar o painel com dados reais, **troque todas as senhas** (veja abaixo) ou apague esses usuários.

Todos usam a senha **`Demo@2026`**:

| Usuário | Unidade |
|---|---|
| `ubs.jardim` | UBS Jardim das Flores |
| `ubs.vila` | UBS Vila Esperança |
| `ubs.centro` | UBS Centro |
| `ubs.belavista` | UBS Bela Vista |
| `ubs.recanto` | UBS Recanto Verde |
| `upa.norte` | UPA Norte |
| `upa.sul` | UPA Sul |
| `hospital` | Hospital Municipal |
| `consultorio.rua` | Consultório na Rua — Equipe Centro |
| `ceo` | CEO |
| `comunicacao` | **Secretaria de Comunicação** (perfil comunicação: só notícias de Cidade Exemplo) |

**Como trocar uma senha:**

1. No cPanel, abra o **Terminal**, se a sua conta tiver.
2. Rode o comando abaixo, trocando `NovaSenha` pela senha nova:
   `php -r 'echo password_hash("NovaSenha", PASSWORD_DEFAULT), PHP_EOL;'`
3. Copie o resultado, que começa com `$2y$`.
4. No phpMyAdmin, abra a tabela `usuarios_painel` e cole esse resultado no campo `senha_hash` do usuário.

**Nunca** grave a senha pura nesse campo. Uma tela "trocar senha" no próprio painel fica como melhoria futura.

#### Segurança do painel

| Proteção | Como funciona |
|---|---|
| **Senhas** | Guardadas só como hash: `password_hash` para criar, `password_verify` para conferir. |
| **Sessão** | Sessão PHP. O cookie é **HttpOnly** (o JavaScript não lê), **Secure** (só em https) e **SameSite=Strict** (não é enviado a partir de outros sites). O id da sessão é trocado no login (`session_regenerate_id`). A sessão termina sozinha depois de 2 horas sem uso. |
| **CSRF** | Toda ação que altera dados exige POST com JSON e o cabeçalho `X-CSRF-Token`, cujo valor vem de `api/sessao.php`. O login também exige o token. |
| **Tentativas de login** | **5 erros** do mesmo usuário e IP em 15 minutos bloqueiam esse usuário e IP por **15 minutos**. **20 erros** do mesmo IP, somando todos os usuários, bloqueiam o IP. A mensagem de erro é sempre a mesma, para ninguém descobrir quais usuários existem. |
| **Perfis separados** | Unidade não acessa notícias; comunicação não acessa as unidades. O servidor confere o perfil em todo pedido (resposta 403). |
| **Só a própria unidade** | A unidade vem da **sessão**, nunca do navegador. Toda alteração confere no servidor se o profissional é daquela unidade. Um id de outra unidade dá "não encontrado" e nada é gravado. |
| **Banco** | PDO com prepared statements em tudo. Todos os campos são validados e têm limite: listas fixas para função, turno, dias e nível; tamanho máximo para os textos; formato para telefone e horário. |
| **Arquivos internos** | O `.htaccess` bloqueia `sql/`, arquivos ocultos, `api/config.php`, `api/db.php`, `api/auth.php` e arquivos `.md` e `.sql`. |

> 🔒 **O painel só funciona em https.** O cookie é "Secure", então em `http://` o login parece não funcionar. Ative o SSL antes (veja "Publicar na HostGator").

**Limitação:** o horário da unidade não pode passar da meia-noite (ex.: 19h às 7h). Unidades que funcionam à noite devem marcar "Funciona 24 horas".

---

## Autora

**Ana Clara Goulart**, para o Hackathon Tech Girls (tema Saúde Pública).
