# Camada 3D

Sistema de gestão de clientes, encomendas e produção para uma loja de impressão 3D, desenvolvido com React e Spring Boot.

## Acesso ao sistema publicado

- Aplicação: <https://camada3d-production.up.railway.app>
- Swagger: <https://camada3d-production.up.railway.app/swagger-ui.html>

Para acessar o sistema, abra o link da aplicação no navegador e crie uma conta pela tela de cadastro.

## Integrantes

- Kayann Leandro de Sá
- Paulo Henrique da Silva Lage
- Andre Luiz Dos Santos
- Nantan Ulisses Moreira

## Executar localmente

Requisitos: JDK 25 ou superior e Node.js 22.12 ou superior. Configure a variável de ambiente `JAVA_HOME` com o caminho da pasta do JDK.

Nenhuma outra variável de ambiente é obrigatória para executar localmente: o backend usa H2 e o frontend usa o proxy local. Mantenha `VITE_API_URL` vazio caso utilize `frontend/.env`.

Inicie o backend:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

No Linux ou macOS, use `sh mvnw spring-boot:run`. Com Maven instalado, também é possível usar `mvn spring-boot:run`.

Em outro terminal, inicie o frontend:

```sh
cd frontend
npm install
npm run dev
```

No PowerShell, se houver bloqueio de scripts, use `npm.cmd install` e `npm.cmd run dev`.
