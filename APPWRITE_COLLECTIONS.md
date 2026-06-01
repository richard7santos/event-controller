# Appwrite — Collections & Atributos

## Configuração do Projeto

| Propriedade     | Valor                                      |
|-----------------|--------------------------------------------|
| Endpoint        | `https://appwrite.cintespbr.org/v1`        |
| Database ID     | `68fe300d00286f2ad20a`                     |
| Storage Bucket  | `eventos` (imagens dos eventos)            |

---

## Collection: `USUARIOS`

**Collection ID:** `68fe41620009211f1022`

| Atributo           | Tipo    | Obrigatório | Padrão    | Descrição                                    |
|--------------------|---------|-------------|-----------|----------------------------------------------|
| `userId`           | String  | Sim         | —         | ID do usuário no Appwrite Auth               |
| `name`             | String  | Sim         | —         | Nome completo                                |
| `email`            | String  | Sim         | —         | E-mail                                       |
| `phone`            | String  | Sim         | —         | Telefone                                     |
| `address`          | String  | Sim         | —         | Logradouro                                   |
| `number`           | String  | Sim         | —         | Número do endereço                           |
| `complement`       | String  | Não         | —         | Complemento do endereço                      |
| `cep`              | String  | Sim         | —         | CEP                                          |
| `isUnipacStudent`  | Boolean | Sim         | `false`   | Indica se é aluno da UNIPAC                  |
| `registrationNumber` | String | Não       | —         | Número de matrícula (somente alunos UNIPAC)  |
| `role`             | String  | Sim         | `default` | Perfil de acesso: `default` ou `admin`       |

### Permissões sugeridas

| Operação | Permissão         |
|----------|-------------------|
| Create   | `users`           |
| Read     | `user:{userId}`   |
| Update   | `user:{userId}`   |
| Delete   | `user:{userId}`   |

### Índices sugeridos

| Atributo | Tipo  | Motivo                                           |
|----------|-------|--------------------------------------------------|
| `userId` | Key   | Busca do perfil pelo ID do usuário autenticado   |

---

## Collection: `EVENTOS`

**Collection ID:** `eventos`

| Atributo            | Tipo           | Obrigatório | Padrão | Descrição                                               |
|---------------------|----------------|-------------|--------|---------------------------------------------------------|
| `nome`              | String         | Sim         | —      | Nome do evento                                          |
| `local`             | String         | Sim         | —      | Nome do local / venue                                   |
| `endereco`          | String         | Sim         | —      | Endereço completo                                       |
| `lotacaoMaxima`     | Integer        | Sim         | —      | Capacidade máxima de participantes                      |
| `informacoesGerais` | String         | Sim         | —      | Descrição / informações gerais do evento                |
| `imagem`            | String (URL)   | Não         | —      | URL da imagem do evento (Storage bucket `eventos`)      |
| `data`              | String         | Sim         | —      | Data do evento no formato `YYYY-MM-DD`                  |
| `horaInicio`        | String         | Sim         | —      | Hora de início no formato `HH:MM`                       |
| `horaFim`           | String         | Não         | —      | Hora de término no formato `HH:MM`                      |
| `participantes`     | String\[\]     | Não         | `[]`   | Array de JSON strings: `{"id":"...","nome":"..."}` |

> **Nota sobre `participantes`:** cada elemento do array é um `JSON.stringify` de um objeto `{ id: userId, nome: userName }`. O parse é feito no cliente ao exibir a lista de participantes.

### Permissões sugeridas

| Operação | Permissão |
|----------|-----------|
| Create   | `role:admin` (Appwrite team/label) |
| Read     | `any`     |
| Update   | `role:admin` |
| Delete   | `role:admin` |

### Índices sugeridos

| Atributo | Tipo  | Motivo                                                    |
|----------|-------|-----------------------------------------------------------|
| `data`   | Key   | Ordenação e filtragem de eventos por data                 |

---

## Storage Bucket: `eventos`

| Propriedade         | Valor                         |
|---------------------|-------------------------------|
| Bucket ID           | `eventos`                     |
| Extensões permitidas | `jpg`, `jpeg`, `png`, `webp` |
| Permissão de upload | Usuários autenticados (`users`) |
| Permissão de leitura | Pública (`any`)               |
