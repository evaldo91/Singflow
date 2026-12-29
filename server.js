const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const CONFIG_FILE = path.join(__dirname, 'config.json');

app.use(express.json());
app.use(express.static('.'));

// Carregar configurações do arquivo
async function loadConfig() {
  try {
    const data = await fs.readFile(CONFIG_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    // Configuração padrão se o arquivo não existe
    return {
      companies: [
        {
          id: 'grupo-batista',
          name: 'Grupo Batista',
          colors: {
            title: '#2563eb',
            role: '#64748b',
            data: '#1e293b',
            background: '#ffffff'
          },
          fields: ['name', 'role', 'sector', 'phone', 'whatsapp', 'telegram', 'email']
        }
      ],
      adminPassword: 'admin'
    };
  }
}

// Salvar configurações no arquivo
async function saveConfig(config) {
  await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
}

// GET /api/config - retorna configurações compartilhadas
app.get('/api/config', async (req, res) => {
  try {
    const config = await loadConfig();
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar configurações' });
  }
});

// POST /api/config - salva configurações compartilhadas
app.post('/api/config', async (req, res) => {
  try {
    await saveConfig(req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar configurações' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
