import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { cookie } from "@elysiajs/cookie";

// In-memory database
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: Date;
}

interface Note {
  id: number;
  title: string;
  content: string;
  userId: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const users: User[] = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@test.com",
    role: "admin",
    createdAt: new Date(),
  },
  {
    id: 2,
    name: "Regular User",
    email: "user@test.com",
    role: "user",
    createdAt: new Date(),
  },
];

const notes: Note[] = [
  {
    id: 1,
    title: "Welcome Note",
    content: "Welcome to your ElysiaJS mini app!",
    userId: 1,
    tags: ["welcome", "intro"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

let userIdCounter = 2;
let noteIdCounter = 2;

// Auth middleware
const authenticate = (context: {
  headers: Record<string, string | undefined>;
  cookie: Record<string, unknown>;
}) => {
  const token = context.headers.authorization?.replace("Bearer ", "");
  if (!token) return null;

  const user = users.find((u) => `token-${u.id}` === token);
  return user || null;
};

const app = new Elysia()
  .use(cors())
  .use(cookie())
  .decorate("authenticate", authenticate)
  .get("/", () => ({
    message: "Welcome to ElysiaJS Mini API",
    version: "1.0.0",
    endpoints: {
      auth: "/auth",
      users: "/users",
      notes: "/notes",
      docs: "/swagger",
    },
  }))
  // Auth routes
  .post(
    "/auth/login",
    ({ body, set }) => {
      const { email, password } = body as { email: string; password: string };

      // Simple auth (in real app, use bcrypt)
      const user = users.find(
        (u) => u.email === email && password === "password123",
      );

      if (!user) {
        set.status = 401;
        return { error: "Invalid credentials" };
      }

      return {
        token: `token-${user.id}`,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 1 }),
      }),
    },
  )
  .post(
    "/auth/register",
    ({ body, set }) => {
      const { name, email, password } = body as {
        name: string;
        email: string;
        password: string;
      };

      if (users.find((u) => u.email === email)) {
        set.status = 400;
        return { error: "Email already exists" };
      }

      const newUser: User = {
        id: ++userIdCounter,
        name,
        email,
        role: "user",
        createdAt: new Date(),
      };
      users.push(newUser);

      return {
        token: `token-${newUser.id}`,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 6 }),
      }),
    },
  )
  .get("/auth/me", ({ headers, set }) => {
    const user = authenticate({ headers, cookie: {} });
    if (!user) {
      set.status = 401;
      return { error: "Not authenticated" };
    }
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  })
  // User routes
  .get("/users", ({ headers, set }) => {
    const user = authenticate({ headers, cookie: {} });
    if (!user) {
      set.status = 401;
      return { error: "Not authenticated" };
    }
    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
    }));
  })
  .get("/users/:id", ({ params, headers, set }) => {
    const user = authenticate({ headers, cookie: {} });
    if (!user) {
      set.status = 401;
      return { error: "Not authenticated" };
    }
    const target = users.find((u) => u.id === Number(params.id));
    if (!target) {
      set.status = 404;
      return { error: "User not found" };
    }
    return {
      id: target.id,
      name: target.name,
      email: target.email,
      role: target.role,
    };
  })
  // Note routes
  .get("/notes", ({ headers, set }) => {
    const user = authenticate({ headers, cookie: {} });
    if (!user) {
      set.status = 401;
      return { error: "Not authenticated" };
    }
    return notes.filter((n) => n.userId === user.id);
  })
  .post(
    "/notes",
    ({ body, headers, set }) => {
      const user = authenticate({ headers, cookie: {} });
      if (!user) {
        set.status = 401;
        return { error: "Not authenticated" };
      }

      const { title, content, tags } = body as {
        title: string;
        content: string;
        tags?: string[];
      };
      const newNote: Note = {
        id: ++noteIdCounter,
        title,
        content,
        userId: user.id,
        tags: tags || [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      notes.push(newNote);
      return newNote;
    },
    {
      body: t.Object({
        title: t.String({ minLength: 1 }),
        content: t.String({ minLength: 1 }),
        tags: t.Optional(t.Array(t.String())),
      }),
    },
  )
  .put("/notes/:id", ({ params, body, headers, set }) => {
    const user = authenticate({ headers, cookie: {} });
    if (!user) {
      set.status = 401;
      return { error: "Not authenticated" };
    }

    const note = notes.find(
      (n) => n.id === Number(params.id) && n.userId === user.id,
    );
    if (!note) {
      set.status = 404;
      return { error: "Note not found" };
    }

    const { title, content, tags } = body as {
      title?: string;
      content?: string;
      tags?: string[];
    };
    if (title) note.title = title;
    if (content) note.content = content;
    if (tags) note.tags = tags;
    note.updatedAt = new Date();

    return note;
  })
  .delete("/notes/:id", ({ params, headers, set }) => {
    const user = authenticate({ headers, cookie: {} });
    if (!user) {
      set.status = 401;
      return { error: "Not authenticated" };
    }

    const index = notes.findIndex(
      (n) => n.id === Number(params.id) && n.userId === user.id,
    );
    if (index === -1) {
      set.status = 404;
      return { error: "Note not found" };
    }

    notes.splice(index, 1);
    return { success: true };
  })
  .listen(3030);

console.log(
  `🦊 ElysiaJS Mini API running at http://localhost:${app.server?.port}`,
);
console.log(`📚 API Documentation: http://localhost:${app.server?.port}/`);
console.log(
  `🔐 Test login: POST /auth/login with { email: "admin@test.com", password: "password123" }`,
);
