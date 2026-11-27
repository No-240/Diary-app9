import { db } from "../config/database.js";

const MIN_TITLE = 3;

// Ubah nilai apa pun menjadi 0/1 untuk kolom BOOLEAN MySQL
const toBit = (v) => (v === true || v === 1 || v === "1" || v === "true" ? 1 : 0);

// READ semua + pencarian: GET /api/diaries?search=kata
export async function getAllDiaries(req, res) {
  try {
    const search = String(req.query.search ?? "").trim();
    let sql = "SELECT * FROM diaries";
    const params = [];

    if (search) {
      sql += " WHERE title LIKE ? OR body LIKE ?";
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += " ORDER BY created_at DESC, id DESC";

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data diary" });
  }
}

// READ satu
export async function getDiaryById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await db.execute("SELECT * FROM diaries WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil detail diary" });
  }
}

// CREATE
export async function createDiary(req, res) {
  try {
    const data = req.body ?? {};
    const title = String(data.title ?? "").trim();
    const body = String(data.body ?? "").trim();
    const diary_date = data.diary_date;
    const mood = data.mood || "🙂";

    if (!title || !diary_date || !body) {
      return res
        .status(400)
        .json({ message: "title, diary_date, dan body wajib diisi" });
    }
    if (title.length < MIN_TITLE) {
      return res
        .status(400)
        .json({ message: `title minimal ${MIN_TITLE} karakter` });
    }

    const preview = body.slice(0, 100);

    const [result] = await db.execute(
      `INSERT INTO diaries (title, diary_date, preview, body, mood)
       VALUES (?, ?, ?, ?, ?)`,
      [title, diary_date, preview, body, mood]
    );

    const [rows] = await db.execute("SELECT * FROM diaries WHERE id = ?", [
      result.insertId,
    ]);
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan diary" });
  }
}

// UPDATE (field yang tidak dikirim tetap memakai nilai lama)
export async function updateDiary(req, res) {
  try {
    const { id } = req.params;

    const [oldRows] = await db.execute("SELECT * FROM diaries WHERE id = ?", [
      id,
    ]);
    if (oldRows.length === 0) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }

    const old = oldRows[0];
    const data = req.body ?? {};

    const title = String(data.title ?? old.title).trim();
    const body = String(data.body ?? old.body).trim();
    const diary_date = data.diary_date ?? old.diary_date;
    const mood = data.mood ?? old.mood;
    const liked = toBit(data.liked ?? old.liked);

    if (!title || !body) {
      return res.status(400).json({ message: "title dan body tidak boleh kosong" });
    }
    if (title.length < MIN_TITLE) {
      return res
        .status(400)
        .json({ message: `title minimal ${MIN_TITLE} karakter` });
    }

    const preview = body.slice(0, 100);

    await db.execute(
      `UPDATE diaries
       SET title = ?, diary_date = ?, preview = ?, body = ?, mood = ?, liked = ?
       WHERE id = ?`,
      [title, diary_date, preview, body, mood, liked, id]
    );

    const [rows] = await db.execute("SELECT * FROM diaries WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memperbarui diary" });
  }
}

// DELETE
export async function deleteDiary(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.execute("DELETE FROM diaries WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }
    res.json({ message: "Diary berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus diary" });
  }
}
