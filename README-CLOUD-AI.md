# Marques AI — conexão online

O site público do Marques não contém chave de API do provedor. A IA roda em um Cloudflare Worker separado, usando o binding Workers AI e um código privado de acesso.

## Configuração do servidor (com um responsável)

1. O responsável cria/usa uma conta Cloudflare e abre **Workers & Pages**.
2. Cria um Worker, publica o exemplo inicial e abre **Edit code**.
3. Substitui o código de exemplo pelo conteúdo completo de `worker.js` deste pacote e publica.
4. Nas configurações do Worker, adiciona uma binding **AI** com o nome exato `AI`.
5. Em **Settings → Variables and Secrets**, adiciona `MARQUES_ACCESS_KEY` como **Secret**. O responsável escolhe um código longo e privado. Não o coloque no GitHub.
6. Publica novamente e copia a URL `https://NOME-DO-WORKER.SUBDOMINIO.workers.dev`.

A cota gratuita do Workers AI é limitada e pode acabar; quando isso acontecer, o Marques não responderá até a cota ser renovada. Não ative cobrança paga sem autorização do responsável. A conta e as chaves devem ser administradas por um responsável de acordo com os requisitos de idade do serviço.

## Ligar o app

1. Abra o site do Marques AI.
2. Entre em **Configurações**.
3. Cole a URL do Worker e o mesmo código privado usado no Secret.
4. Escolha o modelo e toque em **Salvar configurações**.
5. Toque em **Conectar IA**.

O servidor aceita somente o domínio publicado do Marques, exige o código privado e limita o tamanho do histórico. Isso reduz o risco de uso indevido, mas não substitui o cuidado com o código privado.

## Privacidade

As mensagens e o campo de memória do app são enviados ao provedor de IA para gerar respostas. Não salve nem envie senhas, endereço, dados pessoais ou informações privadas.

## Modelos

- `@cf/google/gemma-4-26b-a4b-it` — opção principal.
- `@cf/zai-org/glm-4.7-flash` — alternativa.

A disponibilidade depende do plano, dos limites e da disponibilidade do serviço.
