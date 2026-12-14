# Contrato da API

O backend é simulado em `src/mock-server` e responde a pedidos `fetch` para caminhos que começam por `/api/`, com uma latência de ~400 ms. Os dados ficam em memória e perdem-se quando a página é recarregada.

Todas as datas usam o formato `YYYY-MM-DD`. "Hoje" é a data local do browser.

> **Nota:** os dois endpoints de negócio foram desenvolvidos por equipas diferentes em alturas diferentes, por isso **os formatos de erro não são iguais**. É uma inconsistência conhecida do backend e não está prevista a sua correção.

---

## `GET /api/products`

Lista de produtos.

**200**
```json
[
  { "code": "PRD-A", "name": "Product A" },
  { "code": "PRD-B", "name": "Product B" },
  { "code": "PRD-C", "name": "Product C" }
]
```

---

## `POST /api/production-orders`

Cria uma ordem de produção.

**Pedido**
```json
{ "productCode": "PRD-A", "quantity": 100, "productionDate": "2026-12-11" }
```

**Regras**
- `productCode` tem de existir.
- `quantity` é um número inteiro positivo, no máximo 5000 (capacidade da fábrica).
- `productionDate` não pode ser anterior a hoje.
- Só pode existir uma ordem por produto e por data.

**201 Created**
```json
{ "id": "PO-00001", "productCode": "PRD-A", "quantity": 100, "productionDate": "2026-12-11", "createdAt": "2026-12-11T09:30:00.000Z" }
```

**422 Unprocessable Entity**: erros de validação
```json
{
  "errors": [
    { "field": "quantity", "code": "MAX_CAPACITY", "message": "Quantity exceeds the plant capacity (5000)." },
    { "field": "productionDate", "code": "DATE_IN_PAST", "message": "Production date cannot be in the past." }
  ]
}
```

**409 Conflict**: já existe uma ordem para o produto nessa data
```json
{
  "errors": [
    { "field": null, "code": "DUPLICATE_ORDER", "message": "Production order PO-00001 already exists for this product on 2026-12-11." }
  ]
}
```

Códigos de erro possíveis: `UNKNOWN_PRODUCT`, `INVALID_QUANTITY`, `MAX_CAPACITY`, `INVALID_DATE`, `DATE_IN_PAST`, `DUPLICATE_ORDER`.

---

## `POST /api/quality-inspections`

Regista uma inspeção de qualidade.

**Pedido**
```json
{ "productCode": "PRD-B", "result": "APPROVED", "inspectionDate": "2026-12-11" }
```

**Regras**
- `productCode` tem de existir.
- `result` é `APPROVED` ou `REJECTED`.
- `inspectionDate` não pode ser posterior a hoje.
- Só pode existir uma inspeção por produto e por data.

**201 Created**
```json
{ "id": "QI-00001", "productCode": "PRD-B", "result": "APPROVED", "inspectionDate": "2026-12-11", "createdAt": "2026-12-11T09:30:00.000Z" }
```

**400 Bad Request**: erros de validação
```json
{
  "message": "Validation failed",
  "fieldErrors": { "inspectionDate": "Inspection date cannot be in the future." }
}
```

**409 Conflict**: já existe uma inspeção para o produto nessa data
```json
{ "message": "Product PRD-B already has an inspection (APPROVED) registered on 2026-12-11." }
```

---

## Outras respostas

- **404** `{ "message": "No route for <METHOD> <path>" }` quando o endpoint não existe.
- **500** `{ "message": "Internal server error" }` quando um handler falha.

---

## ADICIONADO

Endpoints acrescentados ao contrato original.

### `GET /api/screens`

Navegação: lista ordenada dos ecrãs disponíveis para o cliente atual. O frontend mostra-os por esta ordem e a raiz abre o primeiro.

**200**
```json
[
  { "id": "production-order", "title": "Production Order" },
  { "id": "quality-inspection", "title": "Quality Inspection" }
]
```

- `id`: identificador estável do ecrã, usado no seu URL (`/screens/:id`).
- `title`: texto mostrado na navegação.

### `GET /api/screens/:id`

Definição de página de um ecrã: tudo o que o ecrã mostra, como uma lista ordenada de blocos. Cada bloco tem a forma `{ type, ...props }`.

**200**
```json
{
  "blocks": [
    { "type": "heading", "text": "Production Order" },
    {
      "type": "form",
      "submit": { "endpoint": "/api/production-orders", "method": "POST", "errorFormat": "error-list" },
      "fields": [
        {
          "type": "select",
          "name": "productCode",
          "label": "Product",
          "required": true,
          "defaultValue": "PRD-A",
          "props": { "dataSource": { "endpoint": "/api/products", "valueKey": "code", "labelKey": "name" } }
        },
        {
          "type": "number",
          "name": "quantity",
          "label": "Quantity",
          "required": true,
          "defaultValue": 100,
          "validation": {
            "min": { "value": 1, "message": "Quantity must be at least 1." },
            "max": { "value": 5000, "message": "Quantity exceeds the plant capacity (5000)." }
          },
          "props": { "step": 1 }
        },
        {
          "type": "date",
          "name": "productionDate",
          "label": "Production date",
          "required": true,
          "defaultValue": { "$token": "today" }
        }
      ]
    }
  ]
}
```

O ecrã `quality-inspection` tem a mesma forma: um `heading` e um `form` que submete para `/api/quality-inspections` com `errorFormat: "field-map"`. Os campos são `productCode` (`select` com o `dataSource` dos produtos, por omissão `PRD-B`), `result` (`select` com opções fixas, por omissão `APPROVED`) e `inspectionDate` (`date`, por omissão a data de hoje):

```json
{
  "type": "select",
  "name": "result",
  "label": "Result",
  "required": true,
  "defaultValue": "APPROVED",
  "props": {
    "options": [
      { "value": "APPROVED", "label": "Approved" },
      { "value": "REJECTED", "label": "Rejected" }
    ]
  }
}
```

**404**: o ecrã não existe.
```json
{ "message": "Screen unknown not found" }
```

**Blocos**
- `heading`: título do ecrã (`text`).
- `notice`: aviso informativo mostrado ao operador (`text`).
- `form`: formulário que cria um registo. `submit` indica o endpoint, o método e o formato de erro (`error-list` ou `field-map`). `fields` é a lista ordenada de campos.

**Campos**
- `type`: `number`, `date`, `select`, `text` ou `textarea`.
- `name`: nome do valor enviado na submissão. Tem de ser um identificador simples (letras, dígitos e `_`, sem começar por dígito), diferente de `root` e único no formulário.
- `label`: texto mostrado.
- `required`: se o campo é obrigatório.
- `defaultValue`: valor inicial, texto, número ou um token de valor (`{ "$token": "today" }` é a data de hoje). Tem de ser um valor que o campo aceite: por exemplo, uma das opções de um `select` com `options`.
- `validation`: regras `min`, `max`, `minLength`, `maxLength` e `pattern`. Cada regra é um valor ou `{ value, message }`, com a mensagem a mostrar.
- `props`: propriedades específicas do tipo:
  - `number`: `step`. Aceita as regras `min` e `max`.
  - `text`: sem props. Aceita as regras `minLength`, `maxLength` e `pattern` (expressão regular, aplicada tal como vem: use `^` e `$` para validar o valor inteiro).
  - `textarea`: texto em várias linhas. `rows` (opcional) é o número de linhas visíveis. Aceita a regra `maxLength`.
  - `select`: as opções vêm de uma de duas fontes, nunca das duas:
    - `dataSource`, com o `endpoint` de onde vêm as opções e as chaves do valor (`valueKey`) e do texto (`labelKey`);
    - `options`, uma lista fixa e não vazia de `{ value, label }`, com valores sem repetições.

Os endpoints de `submit` e `dataSource` têm de ser caminhos relativos que começam por `/api/`, sem `..` (nem codificado, como `%2e%2e`), barras invertidas, query string ou outro domínio. Um endpoint que não cumpra isto torna a definição do bloco inválida, e o bloco mostra o erro.

### Cliente (`X-Customer-Id`)

Todos os pedidos levam o cabeçalho `X-Customer-Id` com o cliente atual. Na demo, este cabeçalho substitui a autenticação: o frontend escolhe o cliente num seletor e nunca o passa no URL nem no corpo. Sem cabeçalho, ou com um cliente desconhecido, o servidor usa o cliente `default`.

O servidor resolve por cliente:
- `GET /api/screens`: a navegação do cliente ou, se não tiver uma própria, a do cliente `default`.
- `GET /api/screens/:id`: a definição de página completa do cliente para esse ecrã ou, se não tiver uma variante própria, a do cliente `default`. As definições não são fundidas: cada variante é completa.

O cliente `acme` tem uma variante do ecrã `production-order`: acrescenta um bloco `notice` sobre a capacidade da fábrica e o campo obrigatório `batchNumber`:

```json
{
  "type": "text",
  "name": "batchNumber",
  "label": "Batch number",
  "required": true,
  "validation": { "pattern": { "value": "^[A-Z]{2}-\\d{4}$", "message": "Batch number must look like AB-1234." } }
}
```

### `POST /api/production-orders`: campos personalizados e `attributes`

Além dos campos padrão, o pedido pode trazer os campos personalizados do cliente. O servidor valida-os e guarda os seus valores em `attributes`, no registo. Campos que não são padrão nem personalizados do cliente são ignorados.

**Pedido** (cliente `acme`)
```json
{ "productCode": "PRD-A", "quantity": 100, "productionDate": "2026-12-11", "batchNumber": "AB-1234" }
```

**201 Created**: a resposta inclui sempre `attributes` (vazio quando o cliente não tem campos personalizados).
```json
{
  "id": "PO-00001",
  "productCode": "PRD-A",
  "quantity": 100,
  "productionDate": "2026-12-11",
  "attributes": { "batchNumber": "AB-1234" },
  "createdAt": "2026-12-11T09:30:00.000Z"
}
```

**422 Unprocessable Entity**: um campo personalizado inválido gera um erro no formato habitual.
```json
{ "errors": [{ "field": "batchNumber", "code": "INVALID_BATCH_NUMBER", "message": "Batch number must look like AB-1234." }] }
```

`POST /api/quality-inspections` segue a mesma regra: os campos personalizados do cliente ficam em `attributes` e os inválidos dão um erro em `fieldErrors`. A resposta 201 inclui sempre `attributes`. Um campo personalizado opcional que venha ausente ou vazio (`""`) não é guardado.

**Pedido** (cliente `acme`)
```json
{ "productCode": "PRD-B", "result": "APPROVED", "inspectionDate": "2026-12-11", "notes": "Scratch on the left panel." }
```

**201 Created**
```json
{
  "id": "QI-00001",
  "productCode": "PRD-B",
  "result": "APPROVED",
  "inspectionDate": "2026-12-11",
  "attributes": { "notes": "Scratch on the left panel." },
  "createdAt": "2026-12-11T09:30:00.000Z"
}
```

**400 Bad Request**
```json
{ "message": "Validation failed", "fieldErrors": { "notes": "Notes must have at most 500 characters." } }
```

Campos personalizados por cliente:
- `acme`, ordens de produção: `batchNumber`, obrigatório, no formato `AA-0000` (duas letras maiúsculas, hífen, quatro dígitos). Código de erro: `INVALID_BATCH_NUMBER`.
- `acme`, inspeções de qualidade: `notes`, opcional, texto com no máximo 500 caracteres.

Um campo personalizado obrigatório ausente ou vazio dá o erro `<Label> is required.` (por exemplo `Batch number is required.`), e um valor que não seja texto dá `<Label> must be text.`. Nas ordens de produção, estes erros têm o código do campo (`INVALID_BATCH_NUMBER`).

O cliente `acme` tem também uma variante do ecrã `quality-inspection`, que acrescenta o campo `notes`:

```json
{
  "type": "textarea",
  "name": "notes",
  "label": "Notes",
  "validation": { "maxLength": { "value": 500, "message": "Notes must have at most 500 characters." } },
  "props": { "rows": 4 }
}
```
