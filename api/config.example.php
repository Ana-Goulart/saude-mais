<?php
/**
 * Saúde+ — MODELO de configuração do banco de dados.
 *
 * COMO USAR:
 * 1. Faça uma cópia deste arquivo com o nome  config.php  (na mesma pasta api/).
 * 2. Preencha com os dados do banco criado no cPanel da HostGator.
 * 3. NUNCA envie o config.php para o Git (ele já está no .gitignore).
 *
 * Na HostGator, o nome do banco e do usuário começam com o seu usuário
 * do cPanel. Exemplo: "meuusuario_saudemais".
 */
return [
    'db_host' => 'localhost',
    'db_name' => 'usuario_saudemais',
    'db_user' => 'usuario_saudemais',
    'db_pass' => 'TROQUE_PELA_SENHA_DO_BANCO',

    // true mostra detalhes de erros na resposta da API (use só enquanto testa)
    'debug'   => false,
];
