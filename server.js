const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
// Caminho do arquivo de configuracoes pode ser sobrescrito (ex.: testes)
const CONFIG_FILE = process.env.CONFIG_FILE || path.join(__dirname, 'config.json');

app.use(express.json());

// Servir apenas a parte publica do site: /assets e index.html
// (evita expor server.js, config.json e arquivos do pacote)
app.use('/assets', express.static(path.join(__dirname, 'assets'), { index: false }));

// Carregar configuracoes do arquivo
async function loadConfig() {
  try {
    const data = await fs.readFile(CONFIG_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    // Configuracao padrao se o arquivo nao existe
    return {
      companies: [
        {
          id: 'grupo-batista',
          name: 'Grupo Batista',
          primaryColor: '#2563eb',
          secondaryColor: '#64748b',
          tertiaryColor: '#1e293b',
          backgroundColor: '#ffffff',
          fields: [
            { id: 'nome', label: 'Nome de exibição', placeholder: 'Ex: Seu Nome', maxLength: 50, enabled: true, type: 'text', isTitle: true },
            { id: 'funcao', label: 'Função', placeholder: 'Ex: Seu Cargo', maxLength: 40, enabled: true, type: 'text', isSubtitle: true },
            { id: 'setor', label: 'Setor', placeholder: 'Ex: Seu Setor', maxLength: 40, enabled: true, type: 'text', isSubtitle: true },
            { id: 'telefone', label: 'Telefone', placeholder: '(00) 00000-0000', maxLength: 15, enabled: true, type: 'tel', prefix: '' },
            { id: 'whatsapp', label: 'WhatsApp', placeholder: '(00) 00000-0000', maxLength: 40, enabled: true, type: 'tel', supportsMode: true, defaultMode: 'numero', prefix: '' },
            { id: 'telegram', label: 'Telegram', placeholder: '@seuusuario', maxLength: 40, enabled: true, type: 'text', supportsMode: true, defaultMode: 'usuario', prefix: '' },
            { id: 'email', label: 'E-mail', placeholder: 'nome@empresa.com.br', maxLength: 60, enabled: true, type: 'email', prefix: '' }
          ]
        }
      ],
      adminPassword: process.env.ADMIN_PASSWORD || 'admin'
    };
  }
}

// Salvar configuracoes no arquivo
async function saveConfig(config) {
  await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
}

// GET /health - healthcheck para monitoramento (Docker, CI/CD, load balancers)
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', uptime: process.uptime() });
});

// GET /api/config - retorna configuracoes compartilhadas
app.get('/api/config', async (req, res) => {
  try {
    const config = await loadConfig();
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar configuracoes' });
  }
});

// POST /api/config - salva configuracoes compartilhadas (com validacao basica)
app.post('/api/config', async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || !Array.isArray(body.companies)) {
    return res.status(400).json({ error: 'Configuracao invalida: esperado JSON com "companies" (lista)' });
  }
  try {
    await saveConfig(body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar configuracoes' });
  }
});

// Pagina inicial
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Fallback: rotas desconhecidas devolvem a aplicacao (SPA)
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/assets')) {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  next();
});

module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}
