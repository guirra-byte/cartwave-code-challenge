
# Cartwave Code Challenge

API desenvolvida em **Node.js + TypeScript** para lidar com inicialização e consulta de pagamentos, comunicando-se com um provedor externo fictício.  
O projeto segue princípios de **Clean Architecture**, **Dependency Injection (DI)** e **testes de integração** de forma isolada.

---

## 🚀 Tecnologias Utilizadas

- **Node.js + TypeScript**
- **Fastify** — servidor HTTP performático
- **Vitest** — test runner
- **Nock** — mock de chamadas HTTP externas
- **Injeção de Dependência manual** (Container Pattern)
- **In-memory repositories** para testes

---

## 🧱 Arquitetura e Decisões Técnicas

### ✔ Clean Architecture + Separação de Camadas
O projeto foi estruturado para manter baixo acoplamento e alta testabilidade:

- `core/` → Regras de negócio (serviços)
- `infra/` → Implementações concretas (repositórios, provider externo)
- `http/` → Controllers e rotas
- `app.ts` → Criação da instância do servidor com DI
- `container.ts` → Definição das dependências reais
- `tests/` → Testes + mocks

Essa estrutura facilita extensão, manutenção e substituição de componentes (ex: trocar o repo por outro banco).

---

### ✔ Testes de Integração com Mocks Realistas
Para garantir comportamento realista sem depender de serviços externos:

- **Nock** simula o provedor de pagamento (`/init-payment` e `/list-payment/:id`)
- **Repositório em memória** permite validar persistência sem banco real
- Cada teste sobe o servidor com um container próprio (isolamento total)

Isso garante previsibilidade, performance e alta cobertura.

---

## 📌 Endpoints

### **POST /api/v1/payments/**
Inicializa um pagamento chamando o provedor externo e salva no repositório interno.

### **GET /api/v1/payments/:id**
Consulta o status do pagamento no provedor externo e atualiza o registro interno.

---

## 🛠 Como Rodar

### Instalar dependências
```bash
npm install
```

### Rodar servidor em desenvolvimento
```bash
npm run dev
```

### Rodar testes
```bash
npm test
```

### Variáveis de ambiente esperadas
```
PAYMENT_PROCESSOR_URL=http://external.provider.com
```

---

## 🧪 Estratégia de Testes

Os testes cobrem:

- Integração dos endpoints com Fastify
- Comunicação com o provedor externo (via mock Nock)
- Persistência no repositório interno mockado
- Tratamento de erros do provider
- Respostas HTTP esperadas

---

## 📌 Próximos Passos (Sugestões)

- Testcontainers para validar repositório real com banco Docker
- OpenAPI/Swagger para documentação automática
- Logs estruturados para auditoria
- Suporte a múltiplos métodos e provedores (Strategy Pattern)

---

## 📄 Licença

MIT
