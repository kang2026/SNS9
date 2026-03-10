import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("app.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  )
`);

const defaultData = {
  profile: {
    name: "제인 도 (Jane Doe)",
    bio: "뉴욕에서 활동하는 크리에이티브 디렉터이자 비주얼 아티스트입니다. 디지털 매체를 통한 미니멀리즘을 탐구합니다. 🍌",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&h=200&auto=format&fit=crop"
  },
  links: [
    { id: "1", icon: "Globe", label: "포트폴리오", href: "#" },
    { id: "2", icon: "Instagram", label: "인스타그램", href: "#" },
    { id: "3", icon: "Twitter", label: "트위터", href: "#" },
    { id: "4", icon: "Briefcase", label: "링크드인", href: "#" },
  ],
  updates: [
    {
      id: "u1",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&h=400&auto=format&fit=crop",
      category: "에디토리얼",
      title: "봄 컬렉션"
    },
    {
      id: "u2",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&h=400&auto=format&fit=crop",
      category: "프레스",
      title: "보그 인터뷰"
    },
    {
      id: "u3",
      image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=400&h=400&auto=format&fit=crop",
      category: "갤러리",
      title: "'24 전시회"
    },
    {
      id: "u4",
      image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=400&h=400&auto=format&fit=crop",
      category: "저널",
      title: "스튜디오 노트"
    }
  ]
};

// Check if data exists, if not insert default
const existing = db.prepare("SELECT * FROM settings WHERE key = 'app_state'").get();
if (!existing) {
  db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("app_state", JSON.stringify(defaultData));
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/state", (req, res) => {
    try {
      const row = db.prepare("SELECT value FROM settings WHERE key = 'app_state'").get() as { value: string } | undefined;
      if (!row) {
        // Fallback to default if somehow missing
        db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)").run("app_state", JSON.stringify(defaultData));
        return res.json(defaultData);
      }
      res.json(JSON.parse(row.value));
    } catch (error) {
      console.error("Error fetching state:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/state", (req, res) => {
    const { password, state } = req.body;
    if (password !== "0930") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    db.prepare("UPDATE settings SET value = ? WHERE key = 'app_state'").run(JSON.stringify(state));
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
