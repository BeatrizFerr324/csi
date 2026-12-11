export default async function handler(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ erro: "Variáveis SUPABASE_URL ou SUPABASE_ANON_KEY não configuradas na Vercel." });
  }

  const baseUrl = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/joias`;
  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  try {
    if (req.method === "GET") {
      const response = await fetch(`${baseUrl}?select=*&order=id.desc`, { headers });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (req.method === "POST") {
      const response = await fetch(baseUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(req.body)
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (req.method === "PATCH") {
      const id = req.query.id;
      if (!id) {
        return res.status(400).json({ erro: "ID obrigatório para alterar." });
      }
      const response = await fetch(`${baseUrl}?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(req.body)
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    return res.status(405).json({ erro: "Método não permitido." });
  } catch (err) {
    return res.status(500).json({ erro: err.message || "Erro interno no servidor." });
  }
}