## **Plataforma de Recrutamento e Seleção - Backend**

Backend da **Plataforma de Recrutamento e Seleção Jacto**, desenvolvido com **NestJS**, **TypeScript** e **Prisma**.

## Pré-requisitos
* **Node.js** (versão utilizada: 22.19.0)
* **Nest CLI** (versão utilizada: 11.0.10)
* **Gerenciador de pacotes:** npm

## Baixando o projeto

```bash
$ git clone <ssh_user>@<ssh_host>:Corporativo/plataforma-recrutamento-e-sele-o/backend.git
$ cd backend 
```

## Instalação das Dependências

```bash
$ npm install
```

## Variáveis de Ambiente
Todas as variáveis específicas de ambiente estão definidas no arquivo .env.example, localizado na raiz do projeto.

## Compilando o Projeto

```bash
$ npm run build
```

## Prisma — ORM de Banco de Dados
Este projeto utiliza **Prisma** como ORM para as interações com o banco de dados.

## Comandos Úteis do Prisma

```bash
# gera os arquivos de migração SQL e aplica no banco de dados
$ npx prisma migrate dev --name init

# executa o seed
$ npx prisma db seed

# limpa o banco de dados (⚠️ apaga todos os dados e aplica as migrações mais recentes)
$ npx prisma migrate reset
```
## Executando o Projeto

```bash
$ npm run start:dev
```

## Gerando Arquivos com o Nest CLI

O NestJS fornece uma CLI poderosa para gerar código de forma rápida e consistente.

```bash
$ nest generate <schematic> <name> [options]

# ou simplesmente:

$ nest g <schematic> <name> [options]
```
## Schematics disponíveis:

Para a lista completa de schematics e opções, consulte a documentação oficial do NestJS:

[https://docs.nestjs.com/cli/usages#nest-generate](https://docs.nestjs.com/cli/usages#nest-generate)

## Exemplos
```bash
$ nest g module user # Cria um módulo chamado 'user'

$ nest g controller user # Cria um controller chamado 'user'

$ nest g service user # Cria um service chamado 'user'
```