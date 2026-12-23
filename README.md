# Oficina Demo

**[Abrir demonstração interativa na Netlify](https://oficina-demo-takagi.netlify.app/)**

Simulador de orçamento para oficinas mecânicas. Mostra como o motorista pode explicar um problema pelo celular e preparar o primeiro contato com a oficina. O projeto usa uma marca fictícia e roda inteiramente no navegador.

![Página inicial em tela grande](docs/desktop.jpg)

[Ver a versão para celular](docs/celular.jpg)

## Experimente em um minuto

1. Clique em **Solicitar orçamento** e depois em **Usar dados de exemplo**.
2. Confira o exemplo de um Onix com ruído ao frear. Experimente mudar o ano ou o relato.
3. Selecione **Preparar pedido** para ver a mensagem que o motorista poderia enviar.
4. Clique em **Simular outro pedido** para recomeçar. Também é possível começar pela lista de serviços.

## Escopo e privacidade

O botão WhatsApp abre uma simulação na própria página. O formulário não envia mensagens, não agenda horários e não calcula preços. Não há banco de dados, painel administrativo, cookies de análise ou integração com a API do WhatsApp neste projeto. Os campos de nome e telefone usam valores fictícios internos. Use apenas exemplos no campo de relato.

A hospedagem pode registrar acessos HTTP. A indicação `noindex` orienta os buscadores, mas qualquer pessoa com o endereço pode abrir a página.

## Executar localmente

Com Python 3 disponível, rode na raiz do projeto:

```sh
git clone https://github.com/FernandoTakagi-code/oficina-demo.git
cd oficina-demo
python -m http.server 8080 --bind 127.0.0.1 --directory public
```

Abra [localhost:8080](http://127.0.0.1:8080). No Windows, se necessário, substitua `python` por `py`. Não há pacotes de produção para instalar.

## Código e regras

| Arquivo | Responsabilidade |
| --- | --- |
| `public/index.html` | Seções, navegação, formulário e janela de prévia |
| `public/style.css` | Estilos responsivos, fonte local e preferência por movimento reduzido |
| `public/app.js` | Lista de serviços, dados de exemplo e montagem da mensagem |
| `public/rules.js` | Validação e limpeza dos campos |
| `tests/regras.test.cjs` | Testes das entradas e verificação básica de chamadas externas |
| `netlify.toml` | Pasta pública e cabeçalhos HTTP |

O ano deve ficar entre 1900 e o próximo ano. O veículo aceita de 2 a 65 caracteres e o relato de 5 a 420. A categoria precisa pertencer à lista de serviços, que inclui a opção **Não sei identificar**.

Com Node.js 22 ou superior, execute `node --test tests/regras.test.cjs`. Para conferir a interface, teste o menu no celular, a seleção do serviço, entradas inválidas e o fechamento da janela com Escape.

## Publicação na Netlify

A versão atual foi publicada manualmente. Alterações neste repositório exigem um novo envio da pasta `public` ao projeto existente até que a integração com Git seja ativada.

Importe este repositório, selecione a branch `main`, deixe o comando de build vazio e use `public` como diretório de publicação. A configuração está no arquivo `netlify.toml`. Na publicação manual, envie somente a pasta `public`. Para atualizar automaticamente a cada push, mantenha a integração Git ativa.

## Adaptação para uma oficina

Confirme a autorização para usar a identidade, os serviços, os contatos e as imagens do estabelecimento. Antes de atender pedidos reais, defina quem recebe os dados, quais informações são necessárias e como o cliente confirma o envio. Um eventual backend deve validar os campos novamente e restringir o acesso aos pedidos.

Desenvolvido por [Fernando Takagi](https://github.com/FernandoTakagi-code). Imagem ilustrativa gerada por IA. Fonte Figtree distribuída sob a [SIL Open Font License](public/OFL.txt).
