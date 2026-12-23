# Oficina Demo | Pedidos e orçamentos

Demonstração para oficinas mecânicas. O cliente informa o veículo e o problema. A oficina recebe o pedido no painel, prepara o orçamento e registra a resposta do cliente. Todo o fluxo funciona sem WhatsApp.

[Endereço do projeto na Netlify](https://oficina-demo-takagi.netlify.app/) · [Visual do site](docs/desktop.jpg) · [Versão para celular](docs/celular.jpg)

![Painel com dois pedidos de exemplo](docs/painel.jpg)

## Experimentar o sistema

1. Em uma instalação com backend ativo, escolha **Solicitar orçamento**, **Usar dados de exemplo** e **Enviar pedido**. O protocolo aparece após a gravação.
2. Abra **Ver pedido no painel**. A primeira visita pelo endereço geral cria uma oficina privada de demonstração ao enviar o pedido. Também é possível começar em **Área da oficina → Criar oficina de teste**.
3. Em **Acesso em outro aparelho**, guarde o código privado. Ele permite consultar e alterar pedidos. Para entrar em outro navegador, cole o código na Área da oficina. Sair remove o código deste navegador. Não há recuperação de acesso.
4. Para receber pedidos na mesma fila, use **Copiar link do cliente**. Compartilhe somente esse link com quem vai simular o motorista. Ele permite enviar pedidos, sem acesso de leitura à fila. O endereço geral cria ambientes separados por navegador.
5. Use **Atualizar** no painel. Selecione **Iniciar análise**, informe preço e itens e salve o orçamento. Registre a decisão manualmente após falar com o cliente. A aprovação não é uma assinatura eletrônica.

## Regras

O servidor valida serviço, modelo, ano, descrição e contato. Cada oficina admite até 50 pedidos. Envios idênticos em dez minutos retornam o protocolo anterior. A sequência é Novo → Em análise → Orçamento pronto → Aprovado → Concluído. É possível recusar antes de aprovar. A proposta exige valor positivo em centavos e descrição. Gravações concorrentes usam controle de versão para impedir a perda silenciosa de alterações.

## Executar no computador

Use Node.js 24 e npm. Na pasta do projeto, execute:

```sh
npm ci
npm test
npm start
```

Abra [a página inicial](http://127.0.0.1:4318/) e [o painel](http://127.0.0.1:4318/painel.html). O servidor local usa SQLite em oficinas.sqlite e aceita apenas conexões deste computador. Para simular dois aparelhos, use navegadores diferentes. Para compartilhar entre aparelhos físicos, publique o backend.

## Arquitetura e publicação

- `public/` contém o HTML, estilos, fonte, imagem, formulário, painel, validações e cliente de API.
- `netlify/functions/pedidos.mjs` recebe POST em `/api/pedidos`. As ações create, list e change usam o código privado via Bearer. A ação order recebe o identificador do link de cliente. O servidor armazena o resumo criptográfico do código.
- `local.mjs` usa o mesmo manipulador com um adaptador SQLite. Na Netlify, o armazenamento é Netlify Blobs com leitura consistente.
- `tests/` cobre validações, isolamento, duplicidade e transições. O arquivo netlify.toml define a pasta pública. Publique com a CLI da Netlify a partir da raiz após vincular ao projeto correto, ou importe a branch main. O envio da pasta public isolada deixa a API indisponível.

## Limites da demonstração

Use apenas dados fictícios. Os pedidos persistem no servidor. O código privado fica no armazenamento local do navegador. O protótipo não oferece gestão de usuários, revogação, expiração ou exclusão automática. Antes de atender clientes reais, implementar contas individuais, controle de acesso, retenção e exclusão, registros de auditoria e cópias de segurança. Não há disparo de mensagens, agenda nem cobrança.

Projeto de Fernando Takagi. Marca fictícia, fotografia ilustrativa gerada por IA e fonte Figtree sob [licença OFL](public/OFL.txt).
