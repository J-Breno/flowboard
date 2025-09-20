# FlowBoard - Seu Kanban Pessoal

O **FlowBoard** é um aplicativo de produtividade baseado no estilo **Kanban**, inspirado no famoso Trello. Permite que você crie e organize tarefas em colunas, arraste e solte cartões, e mantenha um fluxo de trabalho eficiente e intuitivo.

Este projeto foi desenvolvido com **Next.js**, **React**, **TypeScript** e **TailwindCSS**, incorporando animações e funcionalidades modernas.

## 📦 Tecnologias Utilizadas

- **Next.js** 15.x (para renderização do lado do servidor e criação de SPAs)
- **TypeScript** (para tipagem estática)
- **TailwindCSS** (para estilização rápida e responsiva)
- **Framer Motion** (para animações suaves e interativas)
- **@dnd-kit/core** (para drag and drop)
- **Lucide-react** (para ícones)
- **Sonner** (para notificações Toast)
- **React Hook Form** (para manipulação de formulários)
- **Zustand** (para gerenciamento de estado)
- **Recharts** (para gráficos e relatórios)
- **GSAP** (para animações complexas)

## 🚀 Funcionalidades

### 1. **Autenticação de Usuário**
- **Login e Registro**: Criação de contas e login sem backend, utilizando `localStorage`.
- **Gestão de Perfil**: Alteração de nome, email e preferências diretamente nas configurações do usuário.

### 2. **Quadros e Colunas**
- Criação de **quadros** com várias **colunas**.
- **Limite de 5 colunas** por quadro.
- Arraste e solte para organizar as colunas e os cartões.
- **Criação e exclusão de listas** diretamente nas colunas.
  
### 3. **Cartões**
- **Cartões** podem ser movidos entre colunas.
- Edição, remoção e criação de novos cartões.
- Cada cartão pode ter título, descrição e status de prioridade.

### 4. **Favoritos**
- Adicionar quadros aos **favoritos** para acesso rápido.

### 5. **Configurações**
- **Alteração de senha** com validação de força de senha.
- **Notificações**: Ativar/desativar notificações.
- **Escolha de idioma**: Disponível em português (pt-BR).

### 6. **Modo Dark**
- O aplicativo suporta **modo escuro**, alterando o esquema de cores do layout conforme a preferência do usuário.

### 7. **Animações e Interatividade**
- Animações suaves e transições de página com **Framer Motion**.
- Indicadores de força de senha dinâmicos.
- Efeitos de **drag and drop** com **@dnd-kit/core**.

## 💻 Como Rodar o Projeto Localmente

1. **Clone o repositório:**

```bash
git clone https://github.com/seu-usuario/flowboard.git
cd flowboard
```
2. **Instale as dependências:**
```bash
    npm install
```
3. **Inicie o servidor de desenvolvimento:**
```bash
    npm run dev
```

O aplicativo estará disponível em [http://localhost:3000](http://localhost:3000).

## ⚡ Recursos Adicionais

- **Persistência de Dados**: Todos os dados do usuário (configurações, quadros, cartões) são armazenados localmente no navegador usando **localStorage**.
- **Limitações**: O projeto não possui backend, então todos os dados são locais e não persistem entre diferentes dispositivos.

## 📄 Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

---

Feito com ❤️ por [João Breno](https://www.linkedin.com/in/jo%C3%A3o-breno/) 🚀
