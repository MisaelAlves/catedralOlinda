# Catedral em Olinda — Gestão de Membros

Aplicativo desktop desenvolvido para apoiar a secretaria da Assembleia de Deus Catedral em Olinda no cadastro e na consulta de membros, igrejas e congregações.

O sistema centraliza informações pessoais, contatos e dados eclesiásticos dos membros, vinculando cada cadastro a uma igreja. Os dados são armazenados localmente em um banco SQLite.

## Dados do software

| Informação | Descrição |
| --- | --- |
| Projeto | catedralOlinda |
| Versão declarada | 1.0.0 |
| Situação | Em desenvolvimento |
| Desenvolvedor | Misael Alves |
| Contato | misaelalves.ss@gmail.com |
| Licença | MIT — consulte [LICENSE](LICENSE) |

## Recursos implementados

- Cadastro de igrejas e congregações com dados institucionais, endereço, contatos, dirigente e situação cadastral.
- Cadastro de membros vinculado a uma igreja, com dados pessoais e eclesiásticos.
- Consulta de membros com filtros por nome, ministério e situação.
- Consulta de igrejas por nome e cidade.
- Validação de dados e tratamento de CPF duplicado.
- Interface com menu lateral, tema claro e escuro e controles personalizados da janela.
- Prévia de foto e campos dinâmicos para informações dos filhos no formulário de membros.

## Recursos em desenvolvimento

O formulário de membros está sendo ampliado: alguns campos visíveis ainda não são enviados para gravação. A foto e as informações de cônjuge e filhos ainda não são armazenadas.

Também estão pendentes:

- Ajustes de correspondência entre campos do formulário e validações.
- Correção do filtro e da exibição da situação das igrejas.
- Edição e exclusão pela interface; as operações já existem nos modelos e nas rotas HTTP.
- Consulta de aniversariantes com dados reais; a tela atual contém exemplos.
- Relatórios, consultas complementares e impressão de cartões.

## Tecnologias

- **Electron:** execução como aplicativo desktop.
- **Node.js e Express:** servidor local e rotas HTTP.
- **SQLite, sqlite e sqlite3:** armazenamento e acesso aos dados.
- **HTML, CSS e JavaScript:** interface e interação das telas.
- **Font Awesome e Poppins:** ícones e tipografia locais.

## Estrutura do projeto

```text
catedralOlinda/
├── main.js                 # Inicialização do Electron e comunicação IPC
├── package.json            # Dependências e comandos do projeto
├── src/
│   ├── configBD.js         # Localização e abertura do banco
│   ├── initDB.js           # Inicialização das tabelas
│   ├── preload.js          # Ponte entre a interface e o Electron
│   ├── server.js           # Servidor Express
│   ├── models/             # Operações no banco de dados
│   ├── routes/             # Rotas HTTP de igrejas e membros
│   ├── tables/             # Definições das tabelas SQLite
│   └── validators/         # Regras de validação dos cadastros
├── web/
│   ├── index.html          # Painel principal
│   ├── views/              # Telas dos módulos
│   ├── public/             # Scripts, estilos, imagens e ícones
│   └── fonts/              # Fontes locais
└── dadosBD/                # Banco local, gerado na execução e ignorado pelo Git
```

O painel principal carrega os módulos em um iframe. As telas de cadastro e consulta se comunicam com o processo principal do Electron pela ponte definida no preload, e os modelos realizam as operações no SQLite. O Express serve os arquivos da interface e também disponibiliza rotas HTTP.

## Como executar no Windows

É necessário ter Node.js e npm instalados, além do Git para clonar o repositório.

```powershell
git clone https://github.com/MisaelAlves/catedralOlinda.git
cd catedralOlinda
npm install
npm start
```

O comando `npm start` prepara o banco, inicia o servidor na porta `3000` e abre a janela do Electron. A porta precisa estar disponível. O script de inicialização atual utiliza comandos do Windows.

As telas de cadastro e consulta dependem da ponte do Electron; abrir apenas `http://localhost:3000` em um navegador não disponibiliza essa integração.

## Banco de dados

O banco contém duas tabelas principais: `igrejas` e `membros`. Cada membro é vinculado a uma igreja pelo campo `igreja_id`.

Durante o desenvolvimento, o arquivo é criado em `dadosBD/database.db`. A configuração também prevê o armazenamento na pasta de dados do usuário do Electron quando o aplicativo estiver empacotado.

O banco e a pasta `node_modules` não são versionados. Ao clonar o projeto, instale as dependências e execute o aplicativo para criar um banco local vazio. Para preservar os cadastros, mantenha cópias de segurança do banco com o aplicativo fechado.

## Testes

O projeto ainda não possui uma suíte de testes automatizados configurada. O comando `npm test` permanece com a mensagem padrão de teste não definido.
