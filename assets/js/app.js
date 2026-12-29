/**
 * Gerador de Assinaturas de E-mail
 * Código original (V.2.0): Vtreyz
 * Atualizado e modernizado por: Evaldo91 (https://github.com/Evaldo91)
 *
 * LGPD: Todo o processamento ocorre localmente no navegador do usuário.
 */

const STORAGE_KEY = 'signature_generator_config_clean_v1';
const SERVER_CONFIG_KEY = 'signature_generator_server_config';

const CONTACT_ICONS = {
    telefone: 'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z',
    email: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 2v.01L12 13l8-6.99V6H4zm0 12h16V8.5l-7.4 5.55a1 1 0 0 1-1.2 0L4 8.5V18z',
    whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.3c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.7-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4.1-4.7-4.3-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 1.9.8 2.1.1.1.1.3 0 .5-.1.2-.2.3-.3.5l-.5.5c-.2.2-.3.3-.1.6.2.3.9 1.5 2 2.4 1.3 1.2 2.4 1.5 2.7 1.7.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.7.8 2 .9.3.1.5.2.6.4.1.1.1.8-.1 1.4z',
    telegram: 'M21.9 4.3a1 1 0 0 0-1.1-.2L2.8 11.2a1 1 0 0 0 .1 1.9l4.6 1.5 1.8 5.6a1 1 0 0 0 1.7.4l2.7-2.6 4.7 3.5a1 1 0 0 0 1.6-.6l2.8-15.6a1 1 0 0 0-.9-1zM9.2 14.1l8.5-5.3-6.8 6.9-.4 3-1.3-4.6z'
};


function drawTwoToneLine(ctx, x1, y1, x2, y2, thickness, color1, color2, splitRatio = 0.7) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const xm = x1 + dx * splitRatio;
    const ym = y1 + dy * splitRatio;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = thickness;

    // First segment
    ctx.strokeStyle = color1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(xm, ym);
    ctx.stroke();

    // Second segment
    ctx.strokeStyle = color2;
    ctx.beginPath();
    ctx.moveTo(xm, ym);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.restore();
}

function drawIcon(ctx, iconKey, x, y, size, color) {
    const pathData = CONTACT_ICONS[iconKey];
    if (!pathData) return false;
    ctx.save();
    ctx.translate(x, y);
    const scale = size / 24;
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(pathData));
    ctx.restore();
    return true;
}

const DEFAULT_CONFIG = {
    companies: [
        {
            id: 'empresa_padrao',
            name: 'Minha Empresa',
            logo: '',
            primaryColor: '#1f2644',
            secondaryColor: '#334155',
            tertiaryColor: '#475569',
            backgroundColor: '#ffffff',
            backgroundMode: 'color',
            backgroundImage: '',
            vLineEnabled: true,
            vLineColor1: '#1f2644',
            vLineColor2: '#334155',
            hLineEnabled: true,
            hLineColor1: '#1f2644',
            hLineColor2: '#334155'
        }
    ],
    fields: [
        { id: 'nome', label: 'Nome de exibição', placeholder: 'Ex: Seu Nome', maxLength: 50, enabled: true, type: 'text', isTitle: true },
        { id: 'funcao', label: 'Função', placeholder: 'Ex: Seu Cargo', maxLength: 40, enabled: true, type: 'text', isSubtitle: true },
        { id: 'setor', label: 'Setor', placeholder: 'Ex: Seu Setor', maxLength: 40, enabled: true, type: 'text', isSubtitle: true },
        { id: 'telefone', label: 'Telefone', placeholder: '(00) 00000-0000', maxLength: 15, enabled: true, type: 'tel', prefix: '' },
        { id: 'whatsapp', label: 'WhatsApp', placeholder: '(00) 00000-0000', maxLength: 40, enabled: true, type: 'tel', supportsMode: true, defaultMode: 'numero', prefix: '' },
        { id: 'telegram', label: 'Telegram', placeholder: '@seuusuario', maxLength: 40, enabled: true, type: 'text', supportsMode: true, defaultMode: 'usuario', prefix: '' },
        { id: 'email', label: 'E-mail', placeholder: 'nome@empresa.com.br', maxLength: 60, enabled: true, type: 'email', prefix: '' }
    ]
};

// Carrega configuração do servidor (assíncrono) ou fallback para localStorage
// Valor inicial síncrono para que os listeners e renderizações iniciais funcionem
let config = structuredClone(DEFAULT_CONFIG);
async function initConfig() {
    config = await loadServerConfig();
    selectedCompanyId = config.companies[0]?.id || null;
    adminEditingCompanyId = selectedCompanyId;
    // Re-renderiza com a configuração real (servidor ou localStorage)
    renderCompanySelector();
    renderDynamicFields();
    renderAdminCompanies();
    renderAdminFields();
    drawSignature();
}
// Inicialização assíncrona
const configReady = initConfig();
let selectedCompanyId = config.companies[0]?.id || null;

let adminEditingCompanyId = selectedCompanyId;

function getDefaultFields() {
    return structuredClone(DEFAULT_CONFIG.fields);
}

function getActiveCompany() {
    return config.companies.find((c) => c.id === selectedCompanyId) || config.companies[0] || null;
}

function getAdminEditingCompany() {
    return config.companies.find((c) => c.id === adminEditingCompanyId) || config.companies[0] || null;
}

function getCompanyFields(company) {
    if (!company) return [];
    if (!Array.isArray(company.fields)) {
        company.fields = structuredClone(config.fields || DEFAULT_CONFIG.fields);
    }
    return company.fields;
}

const fieldValues = {};
const MULTI_FIELD_IDS = new Set(['telefone', 'whatsapp', 'telegram', 'email']);
const extraFieldValues = {}; // { telefone: ['...'], email: ['...'], ... }

const fieldModes = {
    whatsapp: 'numero',
    telegram: 'usuario'
};
const logoCache = new Map();

function loadConfig() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed.companies)) {
                parsed.companies = parsed.companies.map((c) => ({
                    tertiaryColor: '#334155',
                    backgroundColor: '#ffffff',
                    backgroundMode: c.backgroundMode || 'color',
                    backgroundImage: c.backgroundImage || '',
                    vLineEnabled: c.vLineEnabled !== undefined ? c.vLineEnabled : true,
                    vLineColor1: c.vLineColor1 || c.secondaryColor || '#1f2644',
                    vLineColor2: c.vLineColor2 || c.primaryColor || '#a32b2f',
                    hLineEnabled: c.hLineEnabled !== undefined ? c.hLineEnabled : true,
                    hLineColor1: c.hLineColor1 || c.secondaryColor || '#1f2644',
                    hLineColor2: c.hLineColor2 || c.primaryColor || '#a32b2f',
                    fields: Array.isArray(c.fields) ? c.fields : structuredClone(parsed.fields || DEFAULT_CONFIG.fields),
                    ...c
                }));
            }
            return parsed;
        }
    } catch (_) {
        // Fallback seguro caso localStorage esteja indisponível
    }
    return structuredClone(DEFAULT_CONFIG);
}

function saveConfig() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        // Sincroniza com servidor (assíncrono, não bloqueia)
        saveServerConfig(config).catch(err => console.warn('Erro ao sincronizar com servidor:', err));
    } catch (_) {
        showToast('Aviso: não foi possível salvar no navegador.');
    }
}

async function loadServerConfig() {
    try {
        const response = await fetch('/api/config');
        if (!response.ok) throw new Error('Erro ao carregar configs do servidor');
        const serverConfig = await response.json();
        
        // Se o servidor tem configurações, usa elas; senão, mantém local
        if (serverConfig.companies && serverConfig.companies.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverConfig));
            return serverConfig;
        }
    } catch (error) {
        console.warn('Servidor indisponível, usando configuração local:', error);
    }
    
    // Fallback: carrega do localStorage
    return loadConfig();
}

async function saveServerConfig(config) {
    try {
        const response = await fetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        });
        if (!response.ok) throw new Error('Erro ao salvar no servidor');
    } catch (error) {
        console.warn('Erro ao salvar no servidor:', error);
        // Não lança erro, só loga
    }
}


function parseImportConfig(raw) {
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.companies)) {
            parsed.companies = parsed.companies.map((c) => ({
                tertiaryColor: '#334155',
                backgroundColor: '#ffffff',
                backgroundMode: c.backgroundMode || 'color',
                backgroundImage: c.backgroundImage || '',
                vLineEnabled: c.vLineEnabled !== undefined ? c.vLineEnabled : true,
                vLineColor1: c.vLineColor1 || c.secondaryColor || '#1f2644',
                vLineColor2: c.vLineColor2 || c.primaryColor || '#a32b2f',
                hLineEnabled: c.hLineEnabled !== undefined ? c.hLineEnabled : true,
                hLineColor1: c.hLineColor1 || c.secondaryColor || '#1f2644',
                hLineColor2: c.hLineColor2 || c.primaryColor || '#a32b2f',
                fields: Array.isArray(c.fields) ? c.fields : [],
                ...c
            }));
        }
        return parsed;
    } catch (_) {
        return null;
    }
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function exportConfig() {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'assinatura-config.json');
}

function setupConfigImportExport() {
    document.getElementById('exportConfigBtn').onclick = exportConfig;
    document.getElementById('importConfigBtn').onclick = () => document.getElementById('configImportFile').click();
    document.getElementById('importConfigTxtBtn').onclick = () => {
        const file = document.getElementById('configImportFile').files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const raw = e.target.result;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.companies) {
                if (confirm('Importar essas configurações? Substituirão as atuais.')) {
                    config.companies = parsed.companies;
                    config.fields = parsed.fields;
                    selectedCompanyId = config.companies[0]?.id || null;
                    adminEditingCompanyId = selectedCompanyId;
                    renderAdminCompanies();
                    renderAdminFields();
                    drawSignature();
                    saveConfig();
                    showToast('Configurações importadas com sucesso!');
                }
            } else {
                showToast('Erro: formato JSON inválido');
            }
        };
        reader.readAsText(file);
    };
}

setupConfigImportExport();
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

function formatPhone(value) {
    let v = value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 10) return v.replace(/^(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    if (v.length > 6) return v.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    if (v.length > 2) return v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
    if (v.length > 0) return v.replace(/^(\d*)/, '($1');
    return v;
}

function loadImage(src) {
    if (logoCache.has(src)) return Promise.resolve(logoCache.get(src));
    return new Promise((resolve) => {
        const img = new Image();
        if (typeof src === 'string' && /^https?:\/\//i.test(src)) {
            img.crossOrigin = 'anonymous';
        }
        img.onload = () => {
            logoCache.set(src, img);
            resolve(img);
        };
        img.onerror = () => resolve(null);
        img.src = src;
    });
}


// Validação de segurança para upload de imagens (apenas PNG, JPG, JPEG, WebP ou GIF)
const ALLOWED_IMAGE_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function validateImageFile(file) {
    if (!file) return { valid: false, message: 'Nenhum arquivo selecionado.' };
    if (!ALLOWED_IMAGE_MIME.includes(file.type) || !ALLOWED_IMAGE_EXT.test(file.name)) {
        return {
            valid: false,
            message: 'Arquivo bloqueado por segurança! Envie apenas imagens PNG, JPG, JPEG, WebP ou GIF.'
        };
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return {
            valid: false,
            message: 'A imagem excede o limite de 5 MB.'
        };
    }
    return { valid: true };
}

function renderCompanySelector() {
    const container = document.getElementById('companySelector');
    container.innerHTML = '';

    config.companies.forEach((company) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `company-card ${company.id === selectedCompanyId ? 'selected' : ''}`;
        card.onclick = () => {
            selectedCompanyId = company.id;
            renderCompanySelector();
            renderDynamicFields();
            drawSignature();
        };

        const name = document.createElement('span');
        name.className = 'company-name';
        name.textContent = company.name;

        if (company.logo) {
            const img = document.createElement('img');
            img.src = company.logo;
            img.alt = company.name;
            img.className = 'company-thumb';
            card.append(img, name);
        } else {
            card.append(name);
        }
        container.appendChild(card);
    });
}

function renderDynamicFields() {
    const container = document.getElementById('dynamicFields');
    container.innerHTML = '';

    const activeCompany = getActiveCompany();
    const enabledFields = getCompanyFields(activeCompany).filter((f) => f.enabled);

    enabledFields.forEach((field) => {

        const group = document.createElement('div');
        group.className = 'form-group';

        const supportsMode = field.id === 'whatsapp' || field.id === 'telegram' || field.supportsMode;
        const currentMode = fieldModes[field.id] || field.defaultMode || (field.type === 'tel' ? 'numero' : 'usuario');

        if (supportsMode) {
            const headerRow = document.createElement('div');
            headerRow.className = 'field-header-row';

            const label = document.createElement('label');
            label.htmlFor = `field_${field.id}`;
            label.textContent = field.label;

            const flags = document.createElement('div');
            flags.className = 'mode-flags';

            const optNum = document.createElement('label');
            const radioNum = document.createElement('input');
            radioNum.type = 'radio';
            radioNum.name = `mode_${field.id}`;
            radioNum.value = 'numero';
            radioNum.checked = currentMode === 'numero';
            radioNum.onchange = () => {
                fieldModes[field.id] = 'numero';
                fieldValues[field.id] = formatPhone(fieldValues[field.id] || '');
                renderDynamicFields();
                drawSignature();
            };
            optNum.append(radioNum, document.createTextNode('Número'));

            const optUser = document.createElement('label');
            const radioUser = document.createElement('input');
            radioUser.type = 'radio';
            radioUser.name = `mode_${field.id}`;
            radioUser.value = 'usuario';
            radioUser.checked = currentMode === 'usuario';
            radioUser.onchange = () => {
                fieldModes[field.id] = 'usuario';
                renderDynamicFields();
                drawSignature();
            };
            optUser.append(radioUser, document.createTextNode('Usuário'));

            flags.append(optNum, optUser);
            headerRow.append(label, flags);
            group.appendChild(headerRow);
        } else {
            const label = document.createElement('label');
            label.htmlFor = `field_${field.id}`;
            label.textContent = field.label;
            group.appendChild(label);
        }

        const input = document.createElement('input');
        const effectiveType = supportsMode
            ? (currentMode === 'numero' ? 'tel' : 'text')
            : (field.type || 'text');

        input.type = effectiveType;
        input.id = `field_${field.id}`;
        input.className = 'form-control';
        input.placeholder = supportsMode
            ? (currentMode === 'numero' ? '(00) 00000-0000' : '@seuusuario')
            : (field.placeholder || '');
        input.maxLength = supportsMode && currentMode === 'numero' ? 15 : (field.maxLength || 60);
        input.value = fieldValues[field.id] || '';

        input.oninput = (e) => {
            let val = e.target.value;
            if (effectiveType === 'tel') {
                val = formatPhone(val);
                e.target.value = val;
            }
            fieldValues[field.id] = val;
            drawSignature();
        };

        group.appendChild(input);

        if (MULTI_FIELD_IDS.has(field.id)) {
            if (!Array.isArray(extraFieldValues[field.id])) {
                extraFieldValues[field.id] = [];
            }

            extraFieldValues[field.id].forEach((extraVal, extraIdx) => {
                const extraRow = document.createElement('div');
                extraRow.className = 'extra-field-row';

                const extraInput = document.createElement('input');
                extraInput.type = effectiveType;
                extraInput.className = 'form-control';
                extraInput.placeholder = input.placeholder;
                extraInput.maxLength = input.maxLength;
                extraInput.value = extraVal || '';
                extraInput.oninput = (e) => {
                    let v = e.target.value;
                    if (effectiveType === 'tel') {
                        v = formatPhone(v);
                        e.target.value = v;
                    }
                    extraFieldValues[field.id][extraIdx] = v;
                    drawSignature();
                };

                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'btn btn-danger btn-sm';
                removeBtn.textContent = '×';
                removeBtn.title = 'Remover este item';
                removeBtn.onclick = () => {
                    extraFieldValues[field.id].splice(extraIdx, 1);
                    renderDynamicFields();
                    drawSignature();
                };

                extraRow.append(extraInput, removeBtn);
                group.appendChild(extraRow);
            });

            const addMoreBtn = document.createElement('button');
            addMoreBtn.type = 'button';
            addMoreBtn.className = 'btn btn-secondary btn-sm add-more-btn';
            addMoreBtn.textContent = `+ Adicionar outro ${field.label}`;
            addMoreBtn.onclick = () => {
                extraFieldValues[field.id].push('');
                renderDynamicFields();
            };
            group.appendChild(addMoreBtn);
        }

        container.appendChild(group);
    });
}

async function drawSignature() {
    const canvas = document.getElementById('signatureCanvas');
    const ctx = canvas.getContext('2d');
    const placeholder = document.getElementById('placeholderText');
    const downloadBtn = document.getElementById('downloadBtn');
    const copyBtn = document.getElementById('copyBtn');

    const company = config.companies.find((c) => c.id === selectedCompanyId);
    if (!company) return;

    placeholder.style.display = 'none';
    canvas.style.display = 'block';
    downloadBtn.disabled = false;
    copyBtn.disabled = false;

    const primaryColor = company.primaryColor || '#a32b2f';
    const secondaryColor = company.secondaryColor || '#1f2644';
    const tertiaryColor = company.tertiaryColor || '#334155';
    const backgroundColor = company.backgroundColor || '#ffffff';

    // Fundo configurável (cor sólida ou imagem de fundo)
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (company.backgroundMode === 'image' && company.backgroundImage) {
        const bgImg = await loadImage(company.backgroundImage);
        if (bgImg) {
            const scale = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
            const dw = bgImg.width * scale;
            const dh = bgImg.height * scale;
            const dx = (canvas.width - dw) / 2;
            const dy = (canvas.height - dh) / 2;
            ctx.drawImage(bgImg, dx, dy, dw, dh);
        }
    }

    // Barra lateral de destaque (Cor Principal)
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, 12, canvas.height);

    // Logo à esquerda mantendo proporção
    const logoImg = await loadImage(company.logo);
    if (logoImg) {
        const maxW = 310;
        const maxH = 150;
        const ratio = Math.min(maxW / logoImg.width, maxH / logoImg.height);
        const w = logoImg.width * ratio;
        const h = logoImg.height * ratio;
        const x = 36 + (maxW - w) / 2;
        const y = (canvas.height - h) / 2;
        ctx.drawImage(logoImg, x, y, w, h);
    }

    // Linha divisória vertical (bicolor, arredondada, configurável por perfil)
    if (company.vLineEnabled !== false) {
        const vc1 = company.vLineColor1 || secondaryColor;
        const vc2 = company.vLineColor2 || primaryColor;
        drawTwoToneLine(ctx, 376, 18, 376, canvas.height - 26, 6, vc1, vc2, 0.68);
    }

    // Linha horizontal inferior (bicolor, arredondada, configurável por perfil)
    if (company.hLineEnabled !== false) {
        const hc1 = company.hLineColor1 || secondaryColor;
        const hc2 = company.hLineColor2 || primaryColor;
        drawTwoToneLine(ctx, 18, canvas.height - 12, canvas.width - 18, canvas.height - 12, 6, hc1, hc2, 0.72);
    }

    // Textos dinâmicos com as 3 cores da assinatura
    let yPos = 54;
    const xText = 408;

    const activeFields = getCompanyFields(company).filter((f) => f.enabled);

    // 1. Título (Nome)
    const titleField = activeFields.find((f) => f.isTitle);
    if (titleField) {
        const display = (fieldValues[titleField.id] || '').trim() || titleField.placeholder;
        if (display) {
            ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = primaryColor;
            ctx.fillText(display, xText, yPos);
            yPos += 32;
        }
    }

    // 2. Subtítulos (Função e Setor na mesma linha separados por " | ")
    const subtitleFields = activeFields.filter((f) => f.isSubtitle);
    if (subtitleFields.length > 0) {
        const parts = subtitleFields
            .map((f) => (fieldValues[f.id] || '').trim() || f.placeholder)
            .filter(Boolean);
        if (parts.length > 0) {
            ctx.font = '600 20px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = secondaryColor;
            ctx.fillText(parts.join(' | '), xText, yPos);
            yPos += 32;
        }
    }

    // 3. Demais campos com ícones vetoriais SVG (Path2D)
    // Suporta múltiplos valores para telefone, whatsapp, telegram e email
    // e agrupa automaticamente Telefone, WhatsApp e Telegram quando tiverem o mesmo valor
    const otherFields = activeFields.filter((f) => !f.isTitle && !f.isSubtitle);
    const GROUPABLE_IDS = new Set(['telefone', 'whatsapp', 'telegram']);
    const renderedGroupKeys = new Set();

    function normalizeContactValue(val) {
        return val.trim().toLowerCase();
    }

    function getAllValuesForField(fieldId) {
        const vals = [];
        const primary = (fieldValues[fieldId] || '').trim();
        if (primary) vals.push(primary);
        if (Array.isArray(extraFieldValues[fieldId])) {
            extraFieldValues[fieldId].forEach((v) => {
                const t = (v || '').trim();
                if (t) vals.push(t);
            });
        }
        return vals;
    }

    otherFields.forEach((field) => {
        const allVals = getAllValuesForField(field.id);
        if (allVals.length === 0) return;

        allVals.forEach((rawValue) => {
            if (GROUPABLE_IDS.has(field.id)) {
                const normKey = normalizeContactValue(rawValue);
                if (renderedGroupKeys.has(normKey)) return;
                renderedGroupKeys.add(normKey);

                const matchingIcons = [];
                otherFields.forEach((f) => {
                    if (!GROUPABLE_IDS.has(f.id)) return;
                    const hasMatch = getAllValuesForField(f.id).some((v) => normalizeContactValue(v) === normKey);
                    if (hasMatch && !matchingIcons.includes(f.id)) {
                        matchingIcons.push(f.id);
                    }
                });

                matchingIcons.forEach((iconId, i) => {
                    drawIcon(ctx, iconId, xText + i * 22, yPos - 15, 18, primaryColor);
                });

                ctx.font = '18px "Segoe UI", Arial, sans-serif';
                ctx.fillStyle = tertiaryColor;
                ctx.fillText(rawValue, xText + matchingIcons.length * 22 + 4, yPos);
                yPos += 26;
                return;
            }

            const hasIcon = drawIcon(ctx, field.id, xText, yPos - 15, 18, primaryColor);
            ctx.font = '18px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = tertiaryColor;

            if (hasIcon) {
                ctx.fillText(rawValue, xText + 26, yPos);
            } else {
                ctx.fillText(`${field.prefix || `${field.label}: `}${rawValue}`, xText, yPos);
            }
            yPos += 26;
        });
    });
}


function bindColorHexPair(row, colorSelector, hexSelector, onUpdate) {
    const colorEl = row.querySelector(colorSelector);
    const hexEl = row.querySelector(hexSelector);
    if (!colorEl || !hexEl) return;

    colorEl.oninput = (e) => {
        const val = e.target.value;
        hexEl.value = val;
        onUpdate(val);
    };

    hexEl.oninput = (e) => {
        let val = e.target.value.trim();
        if (val && !val.startsWith('#')) val = '#' + val;
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
            colorEl.value = val.toLowerCase();
            onUpdate(val.toLowerCase());
        }
    };
}

function renderAdminCompanies() {
    const select = document.getElementById('adminCompanySelect');
    const list = document.getElementById('companyAdminList');
    const removeBtn = document.getElementById('removeCompanyBtn');

    if (!config.companies.some((c) => c.id === adminEditingCompanyId)) {
        adminEditingCompanyId = config.companies[0]?.id || null;
    }

    if (select) {
        select.innerHTML = '';
        config.companies.forEach((c) => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = c.name;
            opt.selected = c.id === adminEditingCompanyId;
            select.appendChild(opt);
        });
        select.onchange = (e) => {
            adminEditingCompanyId = e.target.value;
            renderAdminCompanies();
            renderAdminFields();
        };
    }

    if (removeBtn) {
        removeBtn.disabled = config.companies.length <= 1;
    }

    list.innerHTML = '';
    const company = getAdminEditingCompany();
    if (!company) return;

    const row = document.createElement('div');
    row.className = 'admin-item';

    row.innerHTML = `
        <div class="form-group">
            <label>Nome</label>
            <input type="text" class="form-control" value="${company.name}" data-name>
        </div>
        <div class="form-group">
            <label>Cor Principal (Título/Ícones)</label>
            <div class="color-hex-pair">
                <input type="color" class="color-input" value="${company.primaryColor}" data-primary>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.primaryColor}" data-primary-hex placeholder="#a32b2f">
            </div>
        </div>
        <div class="form-group">
            <label>Cor Secundária (Função/Setor)</label>
            <div class="color-hex-pair">
                <input type="color" class="color-input" value="${company.secondaryColor}" data-secondary>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.secondaryColor}" data-secondary-hex placeholder="#1f2644">
            </div>
        </div>
        <div class="form-group">
            <label>Cor Terciária (Dados)</label>
            <div class="color-hex-pair">
                <input type="color" class="color-input" value="${company.tertiaryColor || '#334155'}" data-tertiary>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.tertiaryColor || '#334155'}" data-tertiary-hex placeholder="#334155">
            </div>
        </div>
        <div class="form-group">
            <label>Tipo de Fundo</label>
            <select class="form-control" data-bg-mode>
                <option value="color" ${(company.backgroundMode || 'color') === 'color' ? 'selected' : ''}>Cor Sólida</option>
                <option value="image" ${company.backgroundMode === 'image' ? 'selected' : ''}>Imagem de Fundo</option>
            </select>
        </div>
        <div class="form-group">
            <label>Cor de Fundo</label>
            <div class="color-hex-pair">
                <input type="color" class="color-input" value="${company.backgroundColor || '#ffffff'}" data-bg>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.backgroundColor || '#ffffff'}" data-bg-hex placeholder="#ffffff">
            </div>
        </div>
        <div class="form-group">
            <label>Imagem de Fundo (PNG/JPG/WebP)</label>
            <input type="file" class="form-control" accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif" data-bg-image>
            ${company.backgroundImage ? '<button type="button" class="btn btn-secondary btn-sm" style="margin-top: 4px;" data-bg-remove>Remover Fundo</button>' : ''}
        </div>
        <div class="form-group">
            <label>Trocar Logo (PNG/JPG/WebP)</label>
            <input type="file" class="form-control" accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif" data-logo>
        </div>
        <div class="form-group">
            <label><input type="checkbox" ${company.vLineEnabled !== false ? 'checked' : ''} data-vline-enabled> Linha Vertical</label>
            <div class="color-hex-pair">
                <input type="color" class="color-input" title="Cor superior da linha vertical" value="${company.vLineColor1 || company.secondaryColor || '#1f2644'}" data-vline-c1>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.vLineColor1 || company.secondaryColor || '#1f2644'}" data-vline-c1-hex placeholder="#1f2644">
            </div>
            <div class="color-hex-pair">
                <input type="color" class="color-input" title="Cor inferior da linha vertical" value="${company.vLineColor2 || company.primaryColor || '#a32b2f'}" data-vline-c2>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.vLineColor2 || company.primaryColor || '#a32b2f'}" data-vline-c2-hex placeholder="#a32b2f">
            </div>
        </div>
        <div class="form-group">
            <label><input type="checkbox" ${company.hLineEnabled !== false ? 'checked' : ''} data-hline-enabled> Linha Inferior</label>
            <div class="color-hex-pair">
                <input type="color" class="color-input" title="Cor esquerda da linha inferior" value="${company.hLineColor1 || company.secondaryColor || '#1f2644'}" data-hline-c1>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.hLineColor1 || company.secondaryColor || '#1f2644'}" data-hline-c1-hex placeholder="#1f2644">
            </div>
            <div class="color-hex-pair">
                <input type="color" class="color-input" title="Cor direita da linha inferior" value="${company.hLineColor2 || company.primaryColor || '#a32b2f'}" data-hline-c2>
                <input type="text" class="form-control hex-input" maxlength="7" value="${company.hLineColor2 || company.primaryColor || '#a32b2f'}" data-hline-c2-hex placeholder="#a32b2f">
            </div>
        </div>
    `;

    row.querySelector('[data-name]').oninput = (e) => {
        company.name = e.target.value;
        saveConfig();
        renderCompanySelector();
        if (select) {
            const opt = Array.from(select.options).find((o) => o.value === company.id);
            if (opt) opt.textContent = company.name;
        }
        const nameSpan = document.getElementById('adminFieldsCompanyName');
        if (nameSpan) nameSpan.textContent = company.name;
    };
    bindColorHexPair(row, '[data-primary]', '[data-primary-hex]', (val) => {
        company.primaryColor = val;
        saveConfig();
        drawSignature();
    });
    bindColorHexPair(row, '[data-secondary]', '[data-secondary-hex]', (val) => {
        company.secondaryColor = val;
        saveConfig();
        drawSignature();
    });
    bindColorHexPair(row, '[data-tertiary]', '[data-tertiary-hex]', (val) => {
        company.tertiaryColor = val;
        saveConfig();
        drawSignature();
    });
    bindColorHexPair(row, '[data-bg]', '[data-bg-hex]', (val) => {
        company.backgroundColor = val;
        saveConfig();
        drawSignature();
    });
    row.querySelector('[data-bg-mode]').onchange = (e) => {
        company.backgroundMode = e.target.value;
        saveConfig();
        drawSignature();
    };
    row.querySelector('[data-bg-image]').onchange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const check = validateImageFile(file);
        if (!check.valid) {
            e.target.value = '';
            showToast(check.message);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            company.backgroundImage = reader.result;
            company.backgroundMode = 'image';
            saveConfig();
            renderAdminCompanies();
            drawSignature();
            showToast('Imagem de fundo aplicada localmente!');
        };
        reader.readAsDataURL(file);
    };
    const removeBgBtn = row.querySelector('[data-bg-remove]');
    if (removeBgBtn) {
        removeBgBtn.onclick = () => {
            company.backgroundImage = '';
            company.backgroundMode = 'color';
            saveConfig();
            renderAdminCompanies();
            drawSignature();
            showToast('Imagem de fundo removida.');
        };
    }
    row.querySelector('[data-logo]').onchange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const check = validateImageFile(file);
        if (!check.valid) {
            e.target.value = '';
            showToast(check.message);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            company.logo = reader.result;
            saveConfig();
            renderCompanySelector();
            drawSignature();
            showToast('Logo atualizada localmente!');
        };
        reader.readAsDataURL(file);
    };

    row.querySelector('[data-vline-enabled]').onchange = (e) => {
        company.vLineEnabled = e.target.checked;
        saveConfig();
        drawSignature();
    };
    bindColorHexPair(row, '[data-vline-c1]', '[data-vline-c1-hex]', (val) => {
        company.vLineColor1 = val;
        saveConfig();
        drawSignature();
    });
    bindColorHexPair(row, '[data-vline-c2]', '[data-vline-c2-hex]', (val) => {
        company.vLineColor2 = val;
        saveConfig();
        drawSignature();
    });
    row.querySelector('[data-hline-enabled]').onchange = (e) => {
        company.hLineEnabled = e.target.checked;
        saveConfig();
        drawSignature();
    };
    bindColorHexPair(row, '[data-hline-c1]', '[data-hline-c1-hex]', (val) => {
        company.hLineColor1 = val;
        saveConfig();
        drawSignature();
    });
    bindColorHexPair(row, '[data-hline-c2]', '[data-hline-c2-hex]', (val) => {
        company.hLineColor2 = val;
        saveConfig();
        drawSignature();
    });

    list.appendChild(row);
}

function renderAdminFields() {
    const list = document.getElementById('fieldAdminList');
    const nameSpan = document.getElementById('adminFieldsCompanyName');
    const company = getAdminEditingCompany();
    list.innerHTML = '';

    if (nameSpan) nameSpan.textContent = company ? company.name : '';
    if (!company) return;

    const fields = getCompanyFields(company);
    fields.forEach((field, idx) => {
        const row = document.createElement('div');
        row.className = 'admin-item';

        row.innerHTML = `
            <div class="form-group">
                <label>Rótulo</label>
                <input type="text" class="form-control" value="${field.label}" data-label>
            </div>
            <div class="form-group">
                <label>Placeholder</label>
                <input type="text" class="form-control" value="${field.placeholder || ''}" data-placeholder>
            </div>
            <div class="form-group">
                <label>Prefixo no PNG</label>
                <input type="text" class="form-control" value="${field.prefix || ''}" data-prefix>
            </div>
            <div class="form-group" style="justify-content:center;">
                <label><input type="checkbox" ${field.enabled ? 'checked' : ''} data-enabled> Visível</label>
            </div>
            <button type="button" class="btn btn-danger" data-remove>Excluir</button>
        `;

        row.querySelector('[data-label]').oninput = (e) => {
            field.label = e.target.value;
            saveConfig();
            renderDynamicFields();
        };
        row.querySelector('[data-placeholder]').oninput = (e) => {
            field.placeholder = e.target.value;
            saveConfig();
            renderDynamicFields();
            drawSignature();
        };
        row.querySelector('[data-prefix]').oninput = (e) => {
            field.prefix = e.target.value;
            saveConfig();
            drawSignature();
        };
        row.querySelector('[data-enabled]').onchange = (e) => {
            field.enabled = e.target.checked;
            saveConfig();
            renderDynamicFields();
            drawSignature();
        };
        row.querySelector('[data-remove]').onclick = () => {
            fields.splice(idx, 1);
            saveConfig();
            renderDynamicFields();
            renderAdminFields();
            drawSignature();
        };

        list.appendChild(row);
    });
}

// Eventos globais
document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
        if (btn.dataset.tab !== 'admin' && typeof isAdminUnlocked !== 'undefined' && isAdminUnlocked) {
            isAdminUnlocked = false;
            if (typeof updateAdminLockUI === 'function') updateAdminLockUI();
        }
    };
});

document.getElementById('downloadBtn').onclick = () => {
    const canvas = document.getElementById('signatureCanvas');
    const nome = (fieldValues.nome || 'assinatura').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
    const filename = `assinatura_${nome || 'usuario'}.png`;
    try {
        if (canvas.toBlob) {
            canvas.toBlob((blob) => {
                if (!blob) {
                    showToast('Erro ao gerar PNG. Tente rodar via servidor local ou reenviar a logo pelo Painel de Controle.');
                    return;
                }
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = filename;
                link.href = url;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                showToast('Assinatura baixada!');
            }, 'image/png');
        } else {
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast('Assinatura baixada!');
        }
    } catch (err) {
        console.error('Erro ao baixar PNG:', err);
        showToast('Bloqueio de segurança do navegador (CORS/file://). Abra via Live Server/GitHub Pages ou reenvie a logo pelo Painel.');
    }
};

document.getElementById('copyBtn').onclick = () => {
    const canvas = document.getElementById('signatureCanvas');
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        showToast('Seu navegador não suporta copiar imagem. Use "Baixar PNG".');
        return;
    }
    canvas.toBlob(async (blob) => {
        try {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            showToast('Imagem copiada para a área de transferência!');
        } catch (_) {
            showToast('Não foi possível copiar. Use "Baixar PNG".');
        }
    }, 'image/png');
};

document.getElementById('clearBtn').onclick = () => {
    Object.keys(fieldValues).forEach((k) => delete fieldValues[k]);
    Object.keys(extraFieldValues).forEach((k) => delete extraFieldValues[k]);
    fieldModes.whatsapp = 'numero';
    fieldModes.telegram = 'usuario';
    renderDynamicFields();
    drawSignature();
    showToast('Campos limpos.');
};

document.getElementById('addCompanyBtn').onclick = () => {
    const id = `empresa_${Date.now()}`;
    config.companies.push({
        id,
        name: 'Nova Empresa',
        logo: '',
        primaryColor: '#89b4fa',
        secondaryColor: '#1f2644',
        tertiaryColor: '#334155',
        backgroundColor: '#ffffff',
        fields: getDefaultFields()
    });
    adminEditingCompanyId = id;
    saveConfig();
    renderCompanySelector();
    renderAdminCompanies();
    renderAdminFields();
    showToast('Nova empresa adicionada!');
};

const removeCompanyBtn = document.getElementById('removeCompanyBtn');
if (removeCompanyBtn) {
    removeCompanyBtn.onclick = () => {
        if (config.companies.length <= 1) {
            showToast('Mantenha pelo menos uma empresa.');
            return;
        }
        const idx = config.companies.findIndex((c) => c.id === adminEditingCompanyId);
        if (idx === -1) return;
        const removedName = config.companies[idx].name;
        config.companies.splice(idx, 1);
        adminEditingCompanyId = config.companies[0].id;
        if (selectedCompanyId === null || !config.companies.some((c) => c.id === selectedCompanyId)) {
            selectedCompanyId = config.companies[0].id;
    adminEditingCompanyId = config.companies[0].id;
        }
        saveConfig();
        renderCompanySelector();
        renderDynamicFields();
        renderAdminCompanies();
        renderAdminFields();
        drawSignature();
        showToast(`Empresa "${removedName}" removida.`);
    };
}

document.getElementById('addFieldBtn').onclick = () => {
    const company = getAdminEditingCompany();
    if (!company) return;
    const id = `campo_${Date.now()}`;
    getCompanyFields(company).push({
        id,
        label: 'Novo Campo',
        placeholder: 'Digite aqui',
        maxLength: 50,
        enabled: true,
        type: 'text',
        prefix: 'Info: '
    });
    saveConfig();
    renderDynamicFields();
    renderAdminFields();
    showToast(`Novo campo adicionado em "${company.name}"!`);
};

document.getElementById('resetDefaultsBtn').onclick = () => {
    localStorage.removeItem(STORAGE_KEY);
    config = structuredClone(DEFAULT_CONFIG);
    selectedCompanyId = config.companies[0].id;
    adminEditingCompanyId = config.companies[0].id;
    Object.keys(fieldValues).forEach((k) => delete fieldValues[k]);
    Object.keys(extraFieldValues).forEach((k) => delete extraFieldValues[k]);
    fieldModes.whatsapp = 'numero';
    fieldModes.telegram = 'usuario';
    renderCompanySelector();
    renderDynamicFields();
    renderAdminCompanies();
    renderAdminFields();
    drawSignature();
    showToast('Dados locais apagados e padrões restaurados!');
};

// Inicialização
renderCompanySelector();
renderDynamicFields();
renderAdminCompanies();
renderAdminFields();
drawSignature();

// Paletas dos temas para aplicação opcional na assinatura
const THEME_PALETTES = {
    'catppuccin-mocha': { primaryColor: '#89b4fa', secondaryColor: '#f9e2af', tertiaryColor: '#cdd6f4', backgroundColor: '#1e1e2e' },
    'catppuccin-latte': { primaryColor: '#1e66f5', secondaryColor: '#df8e1d', tertiaryColor: '#4c4f69', backgroundColor: '#eff1f5' },
    'ayu-dark':         { primaryColor: '#e6b450', secondaryColor: '#ffb454', tertiaryColor: '#bfbdb6', backgroundColor: '#0d1017' },
    'dracula':          { primaryColor: '#bd93f9', secondaryColor: '#50fa7b', tertiaryColor: '#f8f8f2', backgroundColor: '#282a36' },
    'everforest-dark':  { primaryColor: '#a7c080', secondaryColor: '#dbbc7f', tertiaryColor: '#d3c6aa', backgroundColor: '#2d353b' },
    'gruvbox-dark':     { primaryColor: '#d79921', secondaryColor: '#fabd2f', tertiaryColor: '#ebdbb2', backgroundColor: '#282828' },
    'kanagawa-wave':    { primaryColor: '#7e9cd8', secondaryColor: '#dca561', tertiaryColor: '#dcd7ba', backgroundColor: '#1f1f28' },
    'monokai-pro':      { primaryColor: '#ffd866', secondaryColor: '#fc9867', tertiaryColor: '#fcfcfa', backgroundColor: '#2d2a2e' },
    'nightfox':         { primaryColor: '#719cd6', secondaryColor: '#dbc074', tertiaryColor: '#cdcecf', backgroundColor: '#192330' },
    'nord':             { primaryColor: '#88c0d0', secondaryColor: '#ebcb8b', tertiaryColor: '#d8dee9', backgroundColor: '#2e3440' }
};

// Gerenciamento de Tema de Cores (salvo localmente)
const THEME_STORAGE_KEY = 'batista_signature_theme';
const themeSelector = document.getElementById('themeSelector');
function applyTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    if (themeSelector && themeSelector.value !== themeName) {
        themeSelector.value = themeName;
    }
    try {
        localStorage.setItem(THEME_STORAGE_KEY, themeName);
    } catch (_) {}
}

function applyPaletteToCompany(company, palette) {
    company.primaryColor = palette.primaryColor;
    company.secondaryColor = palette.secondaryColor;
    company.tertiaryColor = palette.tertiaryColor;
    company.backgroundColor = palette.backgroundColor;
}

if (themeSelector) {
    let savedTheme = 'catppuccin-mocha';
    try {
        savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'catppuccin-mocha';
    } catch (_) {}
    applyTheme(savedTheme);

    themeSelector.addEventListener('change', (e) => {
        applyTheme(e.target.value);
        showToast(`Tema alterado: ${e.target.options[e.target.selectedIndex].text}`);
    });
}

const applySelectedBtn = document.getElementById('applyThemeToSelectedBtn');
if (applySelectedBtn) {
    applySelectedBtn.onclick = () => {
        const themeKey = themeSelector?.value || 'catppuccin-mocha';
        const palette = THEME_PALETTES[themeKey];
        const company = getAdminEditingCompany();
        if (!palette || !company) return;
        applyPaletteToCompany(company, palette);
        saveConfig();
        renderAdminCompanies();
        drawSignature();
        showToast(`Esquema de cores aplicado em "${company.name}"!`);
    };
}

const applyAllBtn = document.getElementById('applyThemeToAllBtn');
if (applyAllBtn) {
    applyAllBtn.onclick = () => {
        const themeKey = themeSelector?.value || 'catppuccin-mocha';
        const palette = THEME_PALETTES[themeKey];
        if (!palette) return;
        config.companies.forEach((c) => applyPaletteToCompany(c, palette));
        saveConfig();
        renderAdminCompanies();
        drawSignature();
        showToast('Esquema de cores aplicado em todas as empresas!');
    };
}

// Bloqueio do Painel de Controle com senha (SHA-256 local)
const ADMIN_PASS_KEY = 'batista_signature_admin_pass_hash';
// Hash SHA-256 de "admin"
const DEFAULT_PASS_HASH = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';
let isAdminUnlocked = false;

async function sha256(text) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
}

function getStoredPassHash() {
    try {
        return localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_PASS_HASH;
    } catch (_) {
        return DEFAULT_PASS_HASH;
    }
}

function updateAdminLockUI() {
    const lockScreen = document.getElementById('adminLockScreen');
    const adminContent = document.getElementById('adminContent');
    if (!lockScreen || !adminContent) return;
    lockScreen.hidden = isAdminUnlocked;
    adminContent.hidden = !isAdminUnlocked;
}

const adminUnlockForm = document.getElementById('adminUnlockForm');
const adminPasswordInput = document.getElementById('adminPasswordInput');
const adminLockError = document.getElementById('adminLockError');

if (adminUnlockForm) {
    adminUnlockForm.onsubmit = async (e) => {
        e.preventDefault();
        const entered = adminPasswordInput.value;
        const hash = await sha256(entered);
        if (hash === getStoredPassHash()) {
            isAdminUnlocked = true;
            adminLockError.hidden = true;
            adminPasswordInput.value = '';
            updateAdminLockUI();
            showToast('Painel desbloqueado!');
        } else {
            adminLockError.hidden = false;
            adminPasswordInput.select();
        }
    };
}

const lockAdminBtn = document.getElementById('lockAdminBtn');
if (lockAdminBtn) {
    lockAdminBtn.onclick = () => {
        isAdminUnlocked = false;
        updateAdminLockUI();
        showToast('Painel bloqueado.');
    };
}

const changePasswordForm = document.getElementById('changePasswordForm');
const newAdminPassword = document.getElementById('newAdminPassword');
if (changePasswordForm) {
    changePasswordForm.onsubmit = async (e) => {
        e.preventDefault();
        const nextPass = newAdminPassword.value.trim();
        if (nextPass.length < 4) {
            showToast('A senha deve ter pelo menos 4 caracteres.');
            return;
        }
        const hash = await sha256(nextPass);
        try {
            localStorage.setItem(ADMIN_PASS_KEY, hash);
            newAdminPassword.value = '';
            showToast('Senha do painel atualizada com sucesso!');
        } catch (_) {
            showToast('Não foi possível salvar a nova senha.');
        }
    };
}

updateAdminLockUI();
