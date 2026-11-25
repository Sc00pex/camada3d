# Camada 3D

O Camada 3D é um sistema de gestão de encomendas para uma loja de impressão 3D. A ideia é reunir os dados dos clientes, os detalhes das peças e o andamento da produção em um só lugar, do orçamento até a entrega.

O projeto usa React, React Router, Axios e Material UI no frontend. O backend foi desenvolvido com Java 25, Spring Boot e Spring Data JPA, com autenticação JWT e documentação pelo Swagger.

## Integrante

Kayann Leandro de Sá

## Como executar

É necessário ter o JDK 25 ou superior e o Node.js 22.12 ou superior instalados. A variável `JAVA_HOME` deve apontar para a pasta do JDK.

Na pasta `backend`, inicie a API:

```powershell
.\mvnw.cmd spring-boot:run
```

No Linux ou macOS, use `sh mvnw spring-boot:run`. Se o Maven já estiver instalado, também é possível executar `mvn spring-boot:run`.

Em outro terminal, entre na pasta `frontend` e execute:

```sh
npm install
npm run dev
```

No PowerShell, caso a execução de scripts esteja bloqueada, use `npm.cmd install` e `npm.cmd run dev`.

A aplicação estará em <http://localhost:5173> e o Swagger em <http://localhost:8080/swagger-ui.html>. Crie sua conta pela tela de cadastro para começar.

Depois de instalar as dependências do frontend, também é possível iniciar os dois serviços pelo arquivo `iniciar.cmd`, na pasta principal. Neste computador, ele aproveita o JDK 25 disponível em `.tools`.

Por padrão, os dados ficam salvos no banco H2, na pasta `backend/data`, e continuam disponíveis após reiniciar a aplicação. Sem uma `JWT_SECRET` definida, é necessário entrar novamente ao reiniciar a API.

Para usar PostgreSQL, crie um banco e defina estas variáveis no terminal do backend antes de iniciá-lo:

```powershell
$env:DATABASE_URL="jdbc:postgresql://localhost:5432/camada3d"
$env:DATABASE_USERNAME="postgres"
$env:DATABASE_PASSWORD="sua_senha"
$env:JWT_SECRET="sua_chave_aleatoria_com_pelo_menos_32_caracteres"
```

O frontend usa o proxy local por padrão. Se a API estiver em outro endereço, configure `VITE_API_URL` no arquivo `frontend/.env`. Nesse caso, defina também `CORS_ORIGINS` no backend com o endereço do frontend.

Com o Docker em execução, há outra opção para iniciar a aplicação completa com PostgreSQL, pela pasta principal:

```sh
docker compose up --build
```

Nesse modo, a aplicação fica em <http://localhost:8080> e o banco utiliza um volume para manter os dados.

Para gerar um único arquivo executável com frontend e backend, execute `node scripts/build.mjs` na pasta principal. O arquivo será criado em `backend/target/camada3d-1.0.0.jar` e pode ser iniciado com `java -jar backend/target/camada3d-1.0.0.jar`.

## Links

- Repositório no GitHub: <https://github.com/Sc00pex/camada3d>.
- Aplicação publicada: a publicar.
- Swagger publicado: a publicar.
- Vídeo de demonstração: a adicionar após a gravação.
