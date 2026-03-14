# JSON → TypeScript Generator

> Convert raw JSON responses into fully-typed TypeScript interfaces or types in seconds.

This tool helps developers quickly generate type-safe models from API responses without manually writing TypeScript definitions. Perfect for frontend developers working with REST APIs.

---

## 🚀 Demo

Paste JSON → Get TypeScript types instantly.

**Input JSON:**

```json
{
  "id": 1,
  "title": "Book",
  "author": {
    "name": "John",
    "age": 42
  }
}
```

**Generated TypeScript:**

```ts
interface Root {
  id: number;
  title: string;
  author: Author;
}

interface Author {
  name: string;
  age: number;
}
```

---

## ✨ Features

### Core functionality

- Convert JSON → TypeScript types
- Generate `type` or `interface`
- Automatic nested type generation
- Smart type inference

### File support

- Import `.json` files
- Export generated types as `types.ts`

### Customization options

Configure how types are generated:

| Option                  | Values                                    |
| ----------------------- | ----------------------------------------- |
| **Type mode**           | `type` \| `interface`                     |
| **Root type name**      | `Root` → `CustomName`                     |
| **Key naming strategy** | `original` \| `camelCase` \| `PascalCase` |
| **ISO date handling**   | `string` \| `Date`                        |

### UI / UX

- Fully responsive layout
- Optimized for split-screen workflow, tablets, and mobile devices
- JSON editor with syntax highlighting
- Instant TypeScript generation

---

## 💡 Use Cases

This tool is useful when:

- Working with REST APIs
- Exploring unknown API responses
- Generating TypeScript models
- Prototyping frontend applications
- Creating typed API clients

---

## 🛠 Tech Stack

- [Vue 3](https://vuejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Monaco Editor](https://microsoft.github.io/monaco-editor/)

---

## 📦 Installation

**Clone the repository:**

```bash
git clone https://github.com/your-username/json-to-ts.git
```

**Install dependencies:**

```bash
npm install
```

**Run dev server:**

```bash
npm run dev
```

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Open issues
- Submit pull requests
- Suggest new features

---

## 📄 License

[MIT License](LICENSE)
