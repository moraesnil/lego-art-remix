// Lego Art Remix - Gerenciador de Temas
class ThemeManager {
    constructor() {
        this.themes = {
            light: 'Claro',
            dark: 'Escuro', 
            ocean: 'Oceano',
            forest: 'Floresta',
            sunset: 'Pôr do Sol',
            purple: 'Roxo',
            minimal: 'Minimalista'
        };
        
        this.currentTheme = localStorage.getItem('selectedTheme') || 'light';
        this.isCollapsed = localStorage.getItem('themeSelectorCollapsed') === 'true';
        
        this.init();
    }
    
    init() {
        this.createThemeSelector();
        this.applyTheme(this.currentTheme);
        this.setupEventListeners();
        
        // Aplicar tema salvo ao carregar a página
        document.addEventListener('DOMContentLoaded', () => {
            this.applyTheme(this.currentTheme);
        });
    }
    
    createThemeSelector() {
        const selectorHTML = `
            <div class="theme-selector-container" id="themeSelector">
                <div class="theme-selector-header">
                    <h6 class="theme-selector-title">🎨 Personalizar</h6>
                    <button class="theme-toggle-btn" id="themeToggleBtn">
                        ${this.isCollapsed ? '▼' : '▲'}
                    </button>
                </div>
                <div class="theme-content" id="themeContent" style="display: ${this.isCollapsed ? 'none' : 'block'}">
                    <div class="theme-grid">
                        ${Object.entries(this.themes).map(([key, name]) => `
                            <div class="theme-option ${key} ${key === this.currentTheme ? 'active' : ''}" 
                                 data-theme="${key}" title="${name}"></div>
                        `).join('')}
                    </div>
                    <div class="theme-labels">
                        ${Object.entries(this.themes).map(([key, name]) => `
                            <div class="theme-label" style="display: ${key === this.currentTheme ? 'block' : 'none'}" data-theme-label="${key}">
                                ${name}
                            </div>
                        `).join('')}
                    </div>
                    <div class="customization-panel">
                        <small style="color: var(--text-muted); margin-bottom: 10px; display: block;">
                            Configurações Avançadas
                        </small>
                        <div class="custom-controls">
                            <label style="font-size: 12px; color: var(--text-secondary); margin-bottom: 5px; display: block;">
                                Cor Principal Personalizada
                            </label>
                            <input type="color" class="custom-color-input" id="customAccentColor" 
                                   value="#007bff" title="Escolher cor personalizada">
                            
                            <label style="font-size: 12px; color: var(--text-secondary); margin-bottom: 5px; display: block; margin-top: 10px;">
                                Opacidade do Fundo: <span id="opacityValue">80%</span>
                            </label>
                            <input type="range" class="modern-slider" id="backgroundOpacity" 
                                   min="20" max="100" value="80" title="Ajustar opacidade">
                                   
                            <div style="margin-top: 15px;">
                                <button class="modern-button" id="resetThemeBtn" style="width: 100%; font-size: 12px;">
                                    Restaurar Padrão
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', selectorHTML);
    }
    
    setupEventListeners() {
        // Toggle do painel
        document.getElementById('themeToggleBtn').addEventListener('click', () => {
            this.toggleThemeSelector();
        });
        
        // Seleção de tema
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const theme = e.target.dataset.theme;
                this.setTheme(theme);
            });
        });
        
        // Cor personalizada
        document.getElementById('customAccentColor').addEventListener('change', (e) => {
            this.setCustomAccentColor(e.target.value);
        });
        
        // Opacidade do fundo
        document.getElementById('backgroundOpacity').addEventListener('input', (e) => {
            this.setBackgroundOpacity(e.target.value);
            document.getElementById('opacityValue').textContent = e.target.value + '%';
        });
        
        // Reset
        document.getElementById('resetThemeBtn').addEventListener('click', () => {
            this.resetTheme();
        });
        
        // Detectar mudanças do sistema (dark mode)
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (this.currentTheme === 'auto') {
                    this.applyTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }
    
    toggleThemeSelector() {
        const content = document.getElementById('themeContent');
        const btn = document.getElementById('themeToggleBtn');
        
        this.isCollapsed = !this.isCollapsed;
        content.style.display = this.isCollapsed ? 'none' : 'block';
        btn.textContent = this.isCollapsed ? '▼' : '▲';
        
        localStorage.setItem('themeSelectorCollapsed', this.isCollapsed);
        
        // Animação suave
        if (!this.isCollapsed) {
            content.style.animation = 'fadeIn 0.3s ease-out';
        }
    }
    
    setTheme(themeName) {
        this.currentTheme = themeName;
        this.applyTheme(themeName);
        this.updateThemeSelector(themeName);
        localStorage.setItem('selectedTheme', themeName);
        
        // Feedback visual
        this.showThemeChangeNotification(this.themes[themeName]);
    }
    
    applyTheme(themeName) {
        document.documentElement.setAttribute('data-theme', themeName);
        
        // Atualizar favicon baseado no tema
        this.updateFavicon(themeName);
        
        // Atualizar meta theme-color
        this.updateThemeColor(themeName);
        
        // Aplicar animação suave na transição
        document.body.style.transition = 'all 0.3s ease';
        
        // Disparar evento personalizado para outros scripts
        document.dispatchEvent(new CustomEvent('themeChanged', {
            detail: { theme: themeName }
        }));
    }
    
    updateThemeSelector(selectedTheme) {
        // Atualizar opções visuais
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.remove('active');
            if (option.dataset.theme === selectedTheme) {
                option.classList.add('active');
            }
        });
        
        // Atualizar labels
        document.querySelectorAll('.theme-label').forEach(label => {
            label.style.display = 'none';
            if (label.dataset.themeLabel === selectedTheme) {
                label.style.display = 'block';
            }
        });
    }
    
    setCustomAccentColor(color) {
        document.documentElement.style.setProperty('--accent-primary', color);
        document.documentElement.style.setProperty('--accent-secondary', this.adjustColor(color, -20));
        
        localStorage.setItem('customAccentColor', color);
        this.showThemeChangeNotification('Cor personalizada aplicada');
    }
    
    setBackgroundOpacity(opacity) {
        const opacityDecimal = opacity / 100;
        document.documentElement.style.setProperty('--card-bg-opacity', opacityDecimal);
        
        // Atualizar todas as variáveis de background com nova opacidade
        const currentTheme = this.currentTheme;
        if (currentTheme === 'dark') {
            document.documentElement.style.setProperty('--card-bg', `rgba(30, 30, 30, ${opacityDecimal})`);
        } else {
            document.documentElement.style.setProperty('--card-bg', `rgba(255, 255, 255, ${opacityDecimal})`);
        }
        
        localStorage.setItem('backgroundOpacity', opacity);
    }
    
    resetTheme() {
        // Remover customizações
        document.documentElement.style.removeProperty('--accent-primary');
        document.documentElement.style.removeProperty('--accent-secondary');
        document.documentElement.style.removeProperty('--card-bg-opacity');
        document.documentElement.style.removeProperty('--card-bg');
        
        // Reset dos controles
        document.getElementById('customAccentColor').value = '#007bff';
        document.getElementById('backgroundOpacity').value = '80';
        document.getElementById('opacityValue').textContent = '80%';
        
        // Limpar localStorage
        localStorage.removeItem('customAccentColor');
        localStorage.removeItem('backgroundOpacity');
        
        // Reaplicar tema atual
        this.applyTheme(this.currentTheme);
        
        this.showThemeChangeNotification('Configurações restauradas');
    }
    
    updateFavicon(theme) {
        // Atualizar favicon baseado no tema (opcional)
        const favicon = document.querySelector('link[rel="icon"]');
        if (favicon && theme === 'dark') {
            // Poderia trocar por um favicon escuro
        }
    }
    
    updateThemeColor(theme) {
        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
            const colors = {
                light: '#f8f9fa',
                dark: '#121212',
                ocean: '#2196f3',
                forest: '#4caf50',
                sunset: '#ff5722',
                purple: '#9c27b0',
                minimal: '#fafafa'
            };
            themeColorMeta.setAttribute('content', colors[theme] || colors.light);
        }
    }
    
    showThemeChangeNotification(themeName) {
        // Criar notificação temporária
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--accent-primary);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-size: 14px;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 15px var(--shadow-medium);
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = `✨ ${themeName}`;
        
        document.body.appendChild(notification);
        
        // Remover após 2 segundos
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
    
    adjustColor(color, amount) {
        // Função auxiliar para ajustar brilho da cor
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * amount);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255))
            .toString(16).slice(1);
    }
    
    // Método público para outros scripts
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    // Método para aplicar tema programaticamente
    setThemeFromCode(themeName) {
        if (this.themes[themeName]) {
            this.setTheme(themeName);
        }
    }
}

// Adicionar estilos para animações que faltam
const additionalStyles = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(-20px); }
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Inicializar o gerenciador de temas
const themeManager = new ThemeManager();

// Tornar disponível globalmente
window.themeManager = themeManager;