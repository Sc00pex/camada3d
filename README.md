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

## Publicação no Railway

O Dockerfile da raiz reúne React, API Spring Boot e Swagger em um único serviço e é detectado pelo Railway. A publicação pode ser feita diretamente pelo painel, sem instalar plugins. As opções de deploy ficam nas configurações do serviço; o antigo formato `railway.json` será descontinuado em 01/12/2026.

1. Envie as alterações do projeto para o GitHub e entre no [Railway](https://railway.com) com sua conta GitHub.
2. Crie um projeto e adicione um banco PostgreSQL. Nas referências abaixo, o serviço do banco se chama `Postgres`.
3. No mesmo projeto, adicione um serviço a partir do repositório `Sc00pex/camada3d`. Autorize o acesso ao repositório privado quando solicitado e mantenha a raiz do repositório como diretório do serviço.
4. Na aba **Variables** do serviço da aplicação, configure:

   | Variável | Valor |
   | --- | --- |
   | `SPRING_PROFILES_ACTIVE` | `postgres` |
   | `DB_HOST` | `${{Postgres.PGHOST}}` |
   | `DB_PORT` | `${{Postgres.PGPORT}}` |
   | `DB_NAME` | `${{Postgres.PGDATABASE}}` |
   | `DATABASE_USERNAME` | `${{Postgres.PGUSER}}` |
   | `DATABASE_PASSWORD` | `${{Postgres.PGPASSWORD}}` |
   | `JWT_SECRET` | Uma chave aleatória com pelo menos 32 caracteres, definida apenas no painel |
   | `SERVER_FORWARD_HEADERS_STRATEGY` | `framework` |
   | `CORS_ORIGINS` | A origem HTTPS gerada para a aplicação, sem barra no final |

   Se o serviço do banco tiver outro nome, substitua `Postgres` nas referências. As variáveis do banco devem ser referenciadas pelo serviço da aplicação; não basta estarem definidas no próprio banco.

5. Mantenha o Dockerfile na raiz para que o Railway o detecte e configure o healthcheck em `/actuator/health`, com timeout de 300 segundos. Aplique as variáveis e faça o deploy. Em **Settings → Networking → Public Networking**, clique em **Generate Domain** e utilize a porta em que a aplicação iniciou, informada nos logs. O backend lê a variável `PORT` fornecida pelo ambiente.
6. Confira o domínio gerado e os caminhos `/actuator/health` e `/swagger-ui.html`. Crie uma conta, cadastre um cliente e uma encomenda e confirme que os registros permanecem após um novo deploy. Depois, preencha os links de publicação abaixo.

O frontend usa a API no mesmo domínio nesse modo. O reconhecimento dos cabeçalhos do proxy preserva o HTTPS original e evita o bloqueio dos arquivos da interface pelo CORS. Após gerar ou alterar o domínio, atualize `CORS_ORIGINS` e aplique as variáveis. Os registros ficam no PostgreSQL, separado do sistema de arquivos temporário do serviço da aplicação.

O Railway oferece um [teste com US$ 5 em créditos por até 30 dias](https://docs.railway.com/pricing/free-trial). O teste termina quando o prazo ou o crédito acaba. O [plano gratuito](https://docs.railway.com/pricing/free-plan) tem limite mensal de uso e pode interromper os serviços quando esse limite for atingido. Consulte o consumo no painel antes da apresentação.

Referências: [Dockerfiles](https://docs.railway.com/builds/dockerfiles), [mudanças nos formatos de configuração](https://docs.railway.com/infrastructure-as-code), [PostgreSQL](https://docs.railway.com/databases/postgresql) e [domínio público](https://docs.railway.com/networking/public-networking).

## Links

- Repositório no GitHub: <https://github.com/Sc00pex/camada3d>.
- Aplicação publicada: <https://camada3d-production.up.railway.app>.
- Swagger publicado: <https://camada3d-production.up.railway.app/swagger-ui.html>.
- Vídeo de demonstração: a adicionar após a gravação.
