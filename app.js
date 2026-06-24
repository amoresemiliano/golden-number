/**
 * VEGEN NEXUS - Business Intelligence Engine v3.2
 * Integración de KPIs Reales con Pentágono de Salud y Alertas
 */

const app = {
    // 1. CONFIGURACIÓN DE OBJETIVOS (Tus métricas de éxito)
    config: {
        objetivos: {
            ventas: 0.70,      // 70% de margen bruto
            operativa: 0.05,   // Máximo 5% merma/desviación stock
            reputacion: 4.5,   // Objetivo de 4.5 estrellas 
            finanzas: 0.20,    // Deuda no mayor al 20% de ingresos
            personal: 60       // 60€ venta/hora persona
        },
        pesos: {
            ventas: 0.30,      // 30% del VGN
            operativa: 0.15,   // 15% del VGN
            reputacion: 0.15,  // 15% del VGN
            finanzas: 0.20,    // 20% del VGN
            personal: 0.20     // 20% del VGN
        }
    },

    // 2. DATOS REALES (Lo que llega de tu negocio) 
    datosReales: {
        ventas: 0.62,          // 🔴 Bajo objetivo (62%)
        operativa: 0.08,       // 🟡 Alerta de merma (8%)
        reputacion: 4.8,       // 🟢 Excelente (4.8 estrellas)
        finanzas: 0.15,        // 🟢 Saneado (Gasto bajo en deuda)
        personal: 45           // 🟠 Un poco flojo (45€/h)
    },

    // UI Configuration
    iconos: {
        ventas: 'fa-chart-line',
        operativa: 'fa-boxes-stacked',
        reputacion: 'fa-ranking-star',
        finanzas: 'fa-building-columns',
        personal: 'fa-users-gear'
    },
    
    nombresPilares: {
        ventas: 'Ventas',
        operativa: 'Operativa',
        reputacion: 'Reputación',
        finanzas: 'Finanzas',
        personal: 'Personal'
    },

    subtitulosPilares: {
        ventas: 'Análisis de la Rentabilidad',
        operativa: 'Control de Logística & Operaciones',
        reputacion: 'Reseñas en Redes Sociales',
        finanzas: 'Análisis de Gastos & Reinversión',
        personal: 'Rendimiento de la Plantilla'
    },

    // 3. BASE DE DATOS DE ALERTAS (Histórico Simulado)
    // nivel: 'red', 'orange', 'yellow', 'green'
    // pilar: 'ventas', 'operativa', 'reputacion', 'finanzas', 'personal'
    alertasHistoricas: [
        { id: 1, pilar: 'ventas', nivel: 'red', titulo: 'MARGEN CRÍTICO', mensaje: 'Tu margen está al 62%. Revisa el coste de proteínas urgentemente.', fecha: 'Hoy, 10:30' },
        { id: 2, pilar: 'operativa', nivel: 'orange', titulo: 'MERMA ELEVADA', mensaje: 'Desviación del 8% detectada. Revisa el cierre de inventario de anoche.', fecha: 'Ayer, 23:45' },
        { id: 3, pilar: 'reputacion', nivel: 'green', titulo: 'REPUTACIÓN TOP', mensaje: 'Mantienes un 4.8. Nexus sugiere campaña de fidelización para clientes VIP.', fecha: 'Lun, 09:00' },
        { id: 4, pilar: 'personal', nivel: 'yellow', titulo: 'TURNO BAJO', mensaje: 'Rendimiento de 45€/h. Sugerencia: Optimizar personal el martes por la tarde.', fecha: 'Dom, 18:20' },
        { id: 5, pilar: 'finanzas', nivel: 'green', titulo: 'DEUDA CONTROLADA', mensaje: 'Los gastos fijos representan solo el 15%. Flujo de caja sano.', fecha: '1 Mar, 08:00' },
        { id: 6, pilar: 'ventas', nivel: 'orange', titulo: 'TENDENCIA BAJA', mensaje: 'El coste del aceite de oliva ha subido un 15% este mes.', fecha: '28 Feb, 11:15' }
    ],

    // Estado actual de navegación
    currentSection: 'home',

    toggleImportModal() {
        const modal = document.getElementById('importModal');
        const panel = document.getElementById('importPanel');

        if (modal.classList.contains('hidden')) {
            modal.classList.remove('hidden');
            // Small timeout to allow display:block to apply before animating transform
            setTimeout(() => {
                panel.classList.remove('translate-y-full');
            }, 10);
        } else {
            panel.classList.add('translate-y-full');
            // Wait for transition to finish before hiding
            setTimeout(() => {
                modal.classList.add('hidden');
            }, 300);
        }
    },

    init() {
        window.app = this;
        this.procesarYRenderizar();
        console.log("Vegen Nexus: Motor de Inteligencia v3.2 Activo.");
    },

    // 4. PROCESAMIENTO: Convierte datos reales a escala 0-100 para el Pentágono
    obtenerEscalas() {
        const d = this.datosReales;
        const o = this.config.objetivos;

        return {
            ventas: Math.min(100, (d.ventas / o.ventas) * 100),
            personal: Math.min(100, (d.personal / o.personal) * 100),
            // En finanzas y operativa, menos es más salud
            finanzas: Math.max(0, (1 - (d.finanzas / 0.40)) * 100),
            reputacion: (d.reputacion / 5) * 100,
            operativa: Math.max(0, (1 - (d.operativa / 0.20)) * 100)
        };
    },

    // 5. CÁLCULO DEL VGN (Número de Oro) 
    calcularVGN() {
        const escalas = this.obtenerEscalas();
        const pesos = this.config.pesos;
        
        let score = (escalas.ventas * pesos.ventas) +
                    (escalas.personal * pesos.personal) +
                    (escalas.finanzas * pesos.finanzas) +
                    (escalas.reputacion * pesos.reputacion) +
                    (escalas.operativa * pesos.operativa);
        
        return Math.round(score);
    },

    procesarYRenderizar() {
        const vgn = this.calcularVGN();
        const escalas = this.obtenerEscalas();

        this.updateVGNUI(vgn);
        this.renderPentagono(escalas);
        this.renderListadoPilares(escalas);
        
        // Renderizar Alertas
        this.renderAlertasDashboard();
        this.renderAlertasCompletas('todas');
    },

    // 6. NAVEGACIÓN
    navigate(sectionId) {
        this.currentSection = sectionId;
        
        // Ocultar todas las secciones de página
        document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
        
        // Mostrar la sección objetivo
        const target = document.getElementById(`sec-${sectionId}`);
        if (target) {
            target.classList.add('active');
        }
        
        // Actualizar UI del menú inferior
        document.querySelectorAll('.nav-link').forEach(l => {
            l.classList.replace('text-amber-600', 'text-gray-400');
        });
        
        // Manejar el caso especial cuando navegamos a alertas-globales desde home
        const navTarget = sectionId === 'alertas-globales' ? 'home' : sectionId;
        
        // Resaltar el botón activo (si existe)
        const activeBtn = document.querySelector(`.nav-link[data-section="${navTarget}"]`);
        if (activeBtn && sectionId !== 'historial-pilar' && sectionId !== 'alertas-globales') {
            activeBtn.classList.replace('text-gray-400', 'text-amber-600');
        }
        
        // Actualizar el label del Header
        const label = document.getElementById('labelSeccion');
        if (label) {
            let labelText = sectionId;
            if(sectionId === 'home') labelText = 'DASHBOARD';
            if(sectionId === 'alertas-globales') labelText = 'ALERTAS';
            if(sectionId === 'historial-pilar') labelText = 'DETALLE PILAR';
            label.innerText = labelText.toUpperCase();
        }
        
        window.scrollTo(0, 0);
    },

    verHistorialPilar(pilarKey) {
        const escalas = this.obtenerEscalas();
        const score = Math.round(escalas[pilarKey]);
        
        // Actualizar UI de la sección de detalle
        document.getElementById('pilarTitle').innerText = this.nombresPilares[pilarKey];
        document.getElementById('pilarSubtitle').innerText = this.subtitulosPilares[pilarKey];
        document.getElementById('pilarScore').innerText = `${score}%`;
        
        const iconEl = document.getElementById('pilarIcon');
        iconEl.className = `fa-solid ${this.iconos[pilarKey]} text-3xl`;
        
        const progressBar = document.getElementById('pilarProgressBar');
        progressBar.style.width = `${score}%`;
        progressBar.className = `h-full transition-all duration-1000 ${this.getColorClass(score, true)}`;
        
        // Renderizar historial de alertas filtrado por pilar
        this.renderAlertasPilar(pilarKey);
        
        // Navegar a la sección
        this.navigate('historial-pilar');
        
        // Resaltar el icono en la barra inferior
        document.querySelectorAll('.nav-link').forEach(l => l.classList.replace('text-amber-600', 'text-gray-400'));
        const activeBtn = document.querySelector(`.nav-link[data-section="${pilarKey}"]`);
        if (activeBtn) activeBtn.classList.replace('text-gray-400', 'text-amber-600');
    },

    // 7. ACTUALIZACIÓN DE UI
    updateVGNUI(vgn) {
        const display = document.getElementById('vgnValue');
        const status = document.getElementById('vgnStatus');
        
        if (!display) return;

        // Animación de conteo
        let count = 0;
        const speed = 20;
        const timer = setInterval(() => {
            if (count >= vgn) {
                clearInterval(timer);
                display.innerText = vgn;
            } else {
                count++;
                display.innerText = count;
            }
        }, speed);

        if (status) {
            if (vgn >= 80) {
                status.innerText = "Negocio Saneado";
                status.className = "text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full mt-2";
            } else if (vgn >= 50) {
                status.innerText = "Atención Requerida";
                status.className = "text-xs font-bold bg-amber-100 text-amber-700 px-3 py-1 rounded-full mt-2";
            } else {
                status.innerText = "Riesgo Crítico";
                status.className = "text-xs font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full mt-2";
            }
        }
    },

    renderPentagono(escalas) {
        const canvas = document.getElementById('pentagonoCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (window.myChart) window.myChart.destroy();

        // Mapear los keys a los labels
        const labels = ['Ventas', 'Personal', 'Finanzas', 'Reputación', 'Operativa'];
        const dataKeys = ['ventas', 'personal', 'finanzas', 'reputacion', 'operativa'];
        const dataValues = dataKeys.map(k => escalas[k]);

        window.myChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Salud Actual',
                    data: dataValues,
                    backgroundColor: 'rgba(191, 149, 63, 0.25)',
                    borderColor: 'rgba(170, 119, 28, 1)',
                    borderWidth: 2,
                    pointBackgroundColor: '#000',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgba(170, 119, 28, 1)',
                    pointRadius: 4,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: { 
                    r: { 
                        min: 0, 
                        max: 100, 
                        ticks: { display: false, stepSize: 20 },
                        grid: { color: '#f3f4f6' },
                        angleLines: { color: '#e5e7eb' },
                        pointLabels: {
                            font: { family: 'Oswald', size: 10, weight: 'bold' },
                            color: '#6b7280'
                        }
                    } 
                },
                plugins: { 
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return ` Score: ${Math.round(context.raw)}%`;
                            }
                        }
                    }
                },
                onClick: (event, elements, chart) => {
                    if (elements && elements.length > 0) {
                        // Capturar el click en un vértice del pentágono
                        const index = elements[0].index;
                        const clickedPilar = dataKeys[index];
                        this.verHistorialPilar(clickedPilar);
                    }
                }
            }
        });
    },

    getColorClass(value, isBg = false) {
        if (value < 50) return isBg ? 'bg-red-500' : 'text-red-500';
        if (value < 75) return isBg ? 'bg-amber-500' : 'text-amber-500';
        return isBg ? 'bg-green-500' : 'text-green-500';
    },

    renderListadoPilares(escalas) {
        const container = document.getElementById('listaPilares');
        if (!container) return;
        
        container.innerHTML = Object.entries(escalas).map(([key, value]) => {
            const numValue = Math.round(value);
            const barColor = this.getColorClass(numValue, true);
            const textColor = numValue < 50 ? 'text-red-600' : 'text-gray-900';
            
            return `
                <div onclick="app.verHistorialPilar('${key}')" class="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center shadow-sm cursor-pointer transition-transform active:scale-95 hover:shadow-md">
                    <div class="flex items-center">
                        <div class="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center mr-3 text-amber-600 shadow-inner">
                            <i class="fa-solid ${this.iconos[key]}"></i>
                        </div>
                        <div>
                            <p class="text-[10px] font-black uppercase tracking-widest text-gray-800 mb-0.5">${this.nombresPilares[key]}</p>
                            <p class="text-[9px] text-gray-400 uppercase tracking-widest mb-1">${this.subtitulosPilares[key]}</p>
                            <p class="text-lg font-black ${textColor}">${numValue}%</p>
                        </div>
                    </div>
                    <div class="flex flex-col items-end gap-1">
                        <div class="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div class="h-full ${barColor} transition-all duration-1000" style="width: ${numValue}%"></div>
                        </div>
                        <i class="fa-solid fa-chevron-right text-[10px] text-gray-300 mt-1"></i>
                    </div>
                </div>
            `;
        }).join('');
    },

    // 8. RENDERIZADO DE ALERTAS
    crearHTMLAlerta(alerta) {
        const borderClass = alerta.nivel === 'red' ? 'red-flag' : 
                            alerta.nivel === 'orange' ? 'orange-flag' : 
                            alerta.nivel === 'yellow' ? 'yellow-flag' : 'green-flag';
                            
        const iconClass = alerta.nivel === 'red' ? 'fa-triangle-exclamation text-red-500' : 
                          alerta.nivel === 'orange' ? 'fa-circle-exclamation text-orange-500' : 
                          alerta.nivel === 'yellow' ? 'fa-bell text-yellow-500' : 'fa-circle-check text-green-500';

        return `
            <div class="p-4 rounded-2xl shadow-sm border border-gray-100 ${borderClass} animate-fade-in cursor-pointer hover:shadow-md transition-shadow" onclick="app.verHistorialPilar('${alerta.pilar}')">
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-2">
                        <i class="fa-solid ${this.iconos[alerta.pilar]} text-gray-400 text-xs"></i>
                        <p class="text-[9px] font-black uppercase tracking-widest text-gray-500">${this.nombresPilares[alerta.pilar]}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-[9px] font-bold text-gray-400">${alerta.fecha}</span>
                        <i class="fa-solid ${iconClass}"></i>
                    </div>
                </div>
                <h4 class="font-black text-sm mt-2 text-gray-800">${alerta.titulo}</h4>
                <p class="text-xs text-gray-600 mt-1 leading-relaxed">${alerta.mensaje}</p>
            </div>
        `;
    },

    renderAlertasDashboard() {
        const container = document.getElementById('listaAlertasDashboard');
        const badge = document.getElementById('totalAlertas');
        if (!container) return;

        // Mostrar solo las 3 más recientes en el dashboard
        const ultimas = this.alertasHistoricas.slice(0, 3);
        
        // Contar alertas críticas/advertencias (rojas y naranjas)
        const alertasActivas = this.alertasHistoricas.filter(a => a.nivel === 'red' || a.nivel === 'orange').length;
        if(badge) badge.innerText = alertasActivas;

        container.innerHTML = ultimas.map(a => this.crearHTMLAlerta(a)).join('');
    },

    renderAlertasPilar(pilarKey) {
        const container = document.getElementById('listaAlertasPilar');
        if (!container) return;

        const alertasPilar = this.alertasHistoricas.filter(a => a.pilar === pilarKey);

        if (alertasPilar.length === 0) {
            container.innerHTML = `<p class="text-center text-sm text-gray-500 my-8 italic">No hay alertas recientes para este pilar.</p>`;
            return;
        }

        container.innerHTML = alertasPilar.map(a => this.crearHTMLAlerta(a)).join('');
    },

    filtrarAlertas(nivel) {
        // Actualizar UI de botones de filtro
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active', 'bg-gray-800', 'text-white');
            btn.classList.add('bg-gray-100', 'text-gray-600');
        });
        
        event.currentTarget.classList.remove('bg-gray-100', 'text-gray-600');
        event.currentTarget.classList.add('active', 'bg-gray-800', 'text-white');

        this.renderAlertasCompletas(nivel);
    },

    renderAlertasCompletas(nivel = 'todas') {
        const container = document.getElementById('listaAlertasCompletas');
        if (!container) return;

        let filtradas = this.alertasHistoricas;
        if (nivel !== 'todas') {
            filtradas = this.alertasHistoricas.filter(a => a.nivel === nivel);
        }

        if (filtradas.length === 0) {
            container.innerHTML = `<p class="text-center text-sm text-gray-500 my-8 italic">No se encontraron alertas en esta categoría.</p>`;
            return;
        }

        container.innerHTML = filtradas.map(a => this.crearHTMLAlerta(a)).join('');
    }
};

// Inicializar la App
document.addEventListener('DOMContentLoaded', () => app.init());