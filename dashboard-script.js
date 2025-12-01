// ==============================================
// Dashboard de Proyectos - Script Principal
// ==============================================

const dashboardState = {
    projects: [],
    filteredProjects: [],
    currentPage: 'proyectos',
    searchTerm: '',
    filters: {
        clientName: '',
        dateFrom: '',
        dateTo: ''
    }
};

// Elementos del DOM
const sidebar = document.querySelector('.sidebar');
const menuToggle = document.querySelector('.menu-toggle');
const menuItems = document.querySelectorAll('.menu-item');
// El título de la página usa id="pageTitle" en el HTML
const pageTitle = document.getElementById('pageTitle');
const pageContents = document.querySelectorAll('.page-content');
const projectsContainer = document.getElementById('projectsContainer');
const projectCount = document.getElementById('projectCount');
const searchInput = document.getElementById('searchInput');
const btnRefresh = document.getElementById('btnRefresh');
const modal = document.getElementById('projectModal');
const modalClose = document.querySelector('.modal-close');
// El cuerpo del modal usa id="modalBody" en el HTML
const modalBody = document.getElementById('modalBody');

// ==============================================
// Inicialización
// ==============================================

function initDashboard() {
    loadProjects();
    renderProjects();
    updateStatistics();
    setupEventListeners();
}

// Cargar proyectos desde localStorage
function loadProjects() {
    const data = localStorage.getItem('projects');
    dashboardState.projects = data ? JSON.parse(data) : [];
    dashboardState.filteredProjects = [...dashboardState.projects];
}

// ==============================================
// Eventos
// ==============================================

function setupEventListeners() {
    // Menu navigation
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateToPage(page);
            sidebar.classList.remove('active');
        });
    });

    // Toggle del menú móvil
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Búsqueda global
    searchInput.addEventListener('input', (e) => {
        dashboardState.searchTerm = e.target.value.toLowerCase();
        filterProjects();
        renderProjects();
    });

    // Botón de actualizar
    btnRefresh.addEventListener('click', () => {
        loadProjects();
        renderProjects();
        updateStatistics();
        showNotification('✓ Datos actualizados');
    });

    // Cerrar modal
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Filtros específicos
    const btnApplyFilter = document.getElementById('btnApplyFilter');
    const btnClearFilter = document.getElementById('btnClearFilter');
    
    if (btnApplyFilter) {
        btnApplyFilter.addEventListener('click', applyFilters);
    }
    if (btnClearFilter) {
        btnClearFilter.addEventListener('click', clearFilters);
    }

    // Exportaciones
    const btnExportJSON = document.getElementById('btnExportJSON');
    const btnExportCSV = document.getElementById('btnExportCSV');
    const btnExportHTML = document.getElementById('btnExportHTML');

    if (btnExportJSON) btnExportJSON.addEventListener('click', exportToJSON);
    if (btnExportCSV) btnExportCSV.addEventListener('click', exportToCSV);
    if (btnExportHTML) btnExportHTML.addEventListener('click', exportToHTML);

    // Limpiar todo
    const btnLimpiar = document.getElementById('btnLimpiar');
    if (btnLimpiar) {
        btnLimpiar.addEventListener('click', clearAllData);
    }
}

// ==============================================
// Navegación
// ==============================================

function navigateToPage(page) {
    dashboardState.currentPage = page;

    // Actualizar menú activo
    menuItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Actualizar título
    const titles = {
        proyectos: '📋 Todos los Proyectos',
        estadisticas: '📊 Estadísticas',
        crear: '➕ Crear Nuevo Proyecto',
        filtros: '🔍 Buscar y Filtrar',
        exportar: '📥 Exportar Datos'
    };
    pageTitle.textContent = titles[page];

    // Mostrar página correspondiente
    pageContents.forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`page-${page}`).classList.add('active');

    // Actualizar contenido según página
    if (page === 'proyectos') {
        renderProjects();
    } else if (page === 'estadisticas') {
        updateStatistics();
    }
}

// ==============================================
// Renderizado de Proyectos
// ==============================================

function renderProjects() {
    const projects = dashboardState.filteredProjects.filter(p => 
        p.projectName.toLowerCase().includes(dashboardState.searchTerm) ||
        p.clientName.toLowerCase().includes(dashboardState.searchTerm)
    );

    projectCount.textContent = projects.length;

    if (projects.length === 0) {
        projectsContainer.innerHTML = `
            <div class="empty-state">
                <p>📭 No hay proyectos que coincidan con tu búsqueda</p>
            </div>
        `;
        return;
    }

    projectsContainer.innerHTML = projects.map(project => createProjectCard(project)).join('');

    // Agregar event listeners a las tarjetas
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-small')) {
                showProjectDetails(card.dataset.projectId);
            }
        });
    });

    // Agregar event listeners a los botones
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            showProjectDetails(btn.dataset.projectId);
        });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            deleteProject(btn.dataset.projectId);
        });
    });
}

function createProjectCard(project) {
    const date = new Date(project.timestamp).toLocaleDateString('es-ES');
    const specs = project.specifications.substring(0, 100) + (project.specifications.length > 100 ? '...' : '');

    return `
        <div class="project-card" data-project-id="${project.id}">
            <div class="card-header">
                <h3>${project.projectName}</h3>
                <span class="badge">${date}</span>
            </div>
            <div class="card-body">
                <p><strong>Cliente:</strong> ${project.clientName}</p>
                <p><strong>Dimensiones:</strong> ${project.dimensions.width} × ${project.dimensions.depth} × ${project.dimensions.height} cm</p>
                <p><strong>Especificaciones:</strong> ${specs}</p>
            </div>
            <div class="card-footer">
                <button class="btn btn-small btn-view" data-project-id="${project.id}">Ver Detalles</button>
                <button class="btn btn-small btn-delete" data-project-id="${project.id}">Eliminar</button>
            </div>
        </div>
    `;
}

function showProjectDetails(projectId) {
    const project = dashboardState.projects.find(p => p.id == projectId);
    if (!project) return;

    modal.classList.add('active');
    
    let content = `
        <div class="project-details">
            <h2>${project.projectName}</h2>
            <p><strong>Cliente:</strong> ${project.clientName}</p>
            <p><strong>Dimensiones:</strong> ${project.dimensions.width} × ${project.dimensions.depth} × ${project.dimensions.height} cm</p>
            <p><strong>Especificaciones:</strong> ${project.specifications}</p>
    `;

    if (project.renderFileData) {
        content += `<div style="margin-top:16px;"><strong>Render:</strong><br/><img src="${project.renderFileData}" style="max-width:300px; height:auto; border-radius:8px; margin-top:8px;"/></div>`;
    }

    content += `<div style="margin-top:16px;">
        <button class="btn btn-primary" onclick="generateProductionManual('${project.id}')">Generar Manual de Producción</button>
    </div></div>`;

    modalBody.innerHTML = content;
}

function closeModal() {
    modal.classList.remove('active');
}

function deleteProject(projectId) {
    if (confirm('¿Estás seguro de que deseas eliminar este proyecto?')) {
        dashboardState.projects = dashboardState.projects.filter(p => p.id != projectId);
        localStorage.setItem('projects', JSON.stringify(dashboardState.projects));
        loadProjects();
        renderProjects();
        showNotification('Proyecto eliminado');
    }
}

// ==============================================
// Generación de Manual de Producción
// ==============================================

async function generateProductionManual(projectId) {
    const project = dashboardState.projects.find(p => p.id == projectId);
    if (!project) return showNotification('No se encontró el proyecto');

    showNotification('Analizando render y generando manual...');

    let components = [];

    // Si hay imagen en base64, analizarla
    if (project.renderFileData && project.renderFileData.startsWith('data:image')) {
        try {
            components = await analyzeImageDataURL(project.renderFileData);
        } catch (err) {
            console.error('Error analizando imagen:', err);
            components = [];
        }
    }

    // Si no detectamos componentes, crear un componente principal
    if (!components || components.length === 0) {
        components = [
            { id: 'main', x: 0, y: 0, w: 1, h: 1, label: 'Elemento Principal (estimado)'}
        ];
    }

    // Mapear a dimensiones físicas (cm)
    const imgWidth = 1;
    const imgHeight = 1;
    let physW, physH;
    if (project.viewType === 'plan') {
        physW = project.dimensions.width || 100;
        physH = project.dimensions.depth || 100;
    } else {
        physW = project.dimensions.width || 100;
        physH = project.dimensions.height || 100;
    }

    const detailed = components.map((c, idx) => {
        const compWidthCm = ((c.w / imgWidth) * physW).toFixed(2);
        const compHeightCm = ((c.h / imgHeight) * physH).toFixed(2);
        const areaM2 = ((compWidthCm/100) * (compHeightCm/100)).toFixed(3);

        const specs = (project.specifications || '').toLowerCase();
        let material = 'MDF 18mm';
        if (specs.includes('acero') || specs.includes('metal')) material = 'Acero/Aluminio';
        if (specs.includes('vidrio')) material = 'Vidrio templado';
        if (specs.includes('madera') && specs.includes('pino')) material = 'Madera maciza';

        const depthDefault = (() => {
            const s = specs;
            if (s.includes('estanter') || s.includes('repisa')) return 30;
            if (s.includes('logo') || s.includes('letra')) return 5;
            if (s.includes('madera') || s.includes('mdf')) return 18;
            return project.dimensions.depth || 3;
        })();

        return {
            id: c.id || 'c' + (idx+1),
            label: c.label || 'Componente ' + (idx+1),
            width_cm: parseFloat(compWidthCm),
            height_cm: parseFloat(compHeightCm),
            depth_cm: depthDefault,
            area_m2: parseFloat(areaM2),
            material: material,
            notes: c.notes || ''
        };
    });

    // Calcular consumibles
    const totalArea = detailed.reduce((s, c) => s + c.area_m2, 0);
    const paintCoverage = 10;
    const materialPaintFactor = (m) => {
        m = (m||'').toLowerCase();
        if (m.includes('madera')) return 1.1;
        if (m.includes('mdf')) return 1.05;
        if (m.includes('acero') || m.includes('metal')) return 1.2;
        return 1.0;
    };
    const paintLiters = Math.max(0.05, detailed.reduce((sum, c) => sum + (c.area_m2 / paintCoverage) * materialPaintFactor(c.material), 0)).toFixed(2);
    const screwsPerM2 = (m) => {
        m = (m||'').toLowerCase();
        if (m.includes('mdf')) return 12;
        if (m.includes('madera')) return 10;
        if (m.includes('acero') || m.includes('metal')) return 6;
        if (m.includes('vidrio')) return 4;
        return 8;
    };
    const screws = detailed.reduce((sum, c) => sum + Math.ceil(c.area_m2 * screwsPerM2(c.material)), 0);
    let ledMeters = 0;
    if ((project.specifications || '').toLowerCase().includes('led')) {
        ledMeters = detailed.reduce((s, c) => s + ((c.width_cm + c.height_cm) * 2)/100, 0).toFixed(2);
    }

    // Generar SVG combinado
    const svgContent = createSVGForComponents(detailed, project);

    // Construir HTML del manual
    const manualData = { project: project, components: detailed, consumables: { paintLiters, screws, ledMeters } };

    const compFiles = detailed.map((c, idx) => {
        const svg = createSVGForComponent(c, project, idx+1);
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        return { id: c.id, label: c.label, svg, url, index: idx+1 };
    });

    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const jsonBlob = new Blob([JSON.stringify(manualData, null, 2)], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);

    const groups = {};
    detailed.forEach(c => {
        const key = c.material || 'Varios';
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
    });

    // Construir HTML dinámicamente con concatenación de strings
    let manualHtml = '<div style="font-family: Segoe UI, Tahoma, Geneva, Verdana, sans-serif; color: #2c3e50;">';
    manualHtml += '<div style="display:flex; justify-content:space-between; align-items:center; gap:20px;">';
    manualHtml += '<div><h2 style="margin:0">Manual de Producción</h2>';
    manualHtml += '<p style="margin:4px 0 0 0; color:#7f8c8d">' + project.projectName + ' — ' + project.clientName + '</p></div>';
    manualHtml += '<div style="text-align:right;"><div style="color:#7f8c8d">Dimensiones</div>';
    manualHtml += '<div style="font-weight:700">' + project.dimensions.width + ' × ' + project.dimensions.depth + ' × ' + project.dimensions.height + ' cm</div></div></div>';
    manualHtml += '<hr style="margin:12px 0 18px 0; border-color:#ecf0f1">';
    manualHtml += '<div style="display:flex; gap:20px; flex-wrap:wrap;">';
    manualHtml += '<div style="flex:1 1 320px; min-width:280px; background:#fff; padding:14px; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.06)">';
    manualHtml += '<h3 style="margin-top:0">Resumen de Componentes</h3>';
    manualHtml += '<p style="color:#7f8c8d; margin-top:6px">Total componentes: <strong>' + detailed.length + '</strong></p>';
    manualHtml += '<ul style="margin-top:10px; padding-left:18px; color:#34495e">';
    detailed.forEach(c => {
        manualHtml += '<li style="margin-bottom:6px"><strong>' + c.label + '</strong> — ' + c.width_cm + '×' + c.height_cm + ' cm — ' + c.material + '</li>';
    });
    manualHtml += '</ul><div style="margin-top:12px">';
    manualHtml += '<button id="downloadSvgBtn" class="btn btn-secondary">Descargar SVG global</button>';
    manualHtml += '<button id="downloadJsonBtn" class="btn btn-secondary" style="margin-left:8px">Descargar JSON</button>';
    manualHtml += '<button id="downloadZipBtn" class="btn btn-secondary" style="margin-left:8px">Descargar ZIP</button>';
    manualHtml += '</div></div>';
    manualHtml += '<div style="flex:2 1 520px; min-width:320px;"><h3 style="margin-bottom:8px">Vista 2D — Previsualización</h3>';
    manualHtml += '<div style="background:#fff; padding:12px; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.06);">' + svgContent + '</div></div></div>';
    manualHtml += '<section style="margin-top:18px"><h3>Detalles por Grupo</h3>';

    Object.keys(groups).forEach(mat => {
        const items = groups[mat];
        manualHtml += '<div style="margin-top:12px;"><h4 style="margin-bottom:8px;">Material: ' + mat + ' — ' + items.length + ' pieza(s)</h4>';
        manualHtml += '<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">';
        items.forEach(item => {
            const idx = detailed.findIndex(d => d.id === item.id);
            const compFile = compFiles[idx];
            manualHtml += '<div style="background:#fff; padding:12px; border-radius:8px; box-shadow:0 1px 6px rgba(0,0,0,0.05);">';
            manualHtml += '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">';
            manualHtml += '<strong style="color:#2c3e50;">' + item.label + '</strong>';
            manualHtml += '<span style="color:#7f8c8d; font-size:12px;">' + item.area_m2 + ' m²</span></div>';
            manualHtml += '<div style="margin-top:8px; display:flex; gap:8px; align-items:flex-start;">';
            manualHtml += '<div style="flex:0 0 120px;"><img src="' + compFile.url + '" alt="svg" style="width:120px; height:auto; border-radius:6px; background:#fafafa; border:1px solid #ecf0f1;" /></div>';
            manualHtml += '<div style="flex:1 1 auto;">';
            manualHtml += '<div style="color:#34495e; font-size:14px;">Dimensiones: <strong>' + item.width_cm + ' × ' + item.height_cm + ' × ' + item.depth_cm + ' cm</strong></div>';
            manualHtml += '<div style="color:#7f8c8d; margin-top:6px; font-size:13px;">Material: ' + item.material + '</div>';
            manualHtml += '<div style="margin-top:8px; display:flex; gap:8px;">';
            manualHtml += '<button class="btn btn-primary btn-download-comp" data-url="' + compFile.url + '" data-name="component_' + compFile.index + '_' + compFile.id + '.svg">Descargar SVG</button>';
            manualHtml += '<button class="btn btn-secondary btn-copy-spec" data-spec="' + JSON.stringify(item).replace(/"/g, '&quot;') + '">Copiar Especificación</button>';
            manualHtml += '</div></div></div></div>';
        });
        manualHtml += '</div></div>';
    });

    manualHtml += '</section></div>';

    modalBody.innerHTML = manualHtml;

    // Attach download handlers
    document.getElementById('downloadSvgBtn').addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = svgUrl;
        a.download = 'manual_' + project.id + '_components.svg';
        a.click();
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = jsonUrl;
        a.download = 'manual_' + project.id + '.json';
        a.click();
    });

    document.getElementById('downloadZipBtn').addEventListener('click', async () => {
        if (typeof JSZip === 'undefined') {
            alert('JSZip no disponible');
            return;
        }
        const zip = new JSZip();
        zip.file('manual_' + project.id + '.json', JSON.stringify(manualData, null, 2));
        zip.file('manual_' + project.id + '_components.svg', svgContent);
        compFiles.forEach(cf => {
            zip.file('components/' + cf.index + '_' + cf.id + '.svg', cf.svg);
        });
        const blob = await zip.generateAsync({ type: 'blob' });
        const urlZip = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = urlZip;
        a.download = 'manual_' + project.id + '_package.zip';
        a.click();
        URL.revokeObjectURL(urlZip);
    });

    document.querySelectorAll('.btn-download-comp').forEach(btn => {
        btn.addEventListener('click', () => {
            const url = btn.getAttribute('data-url');
            const name = btn.getAttribute('data-name');
            const a = document.createElement('a');
            a.href = url;
            a.download = name;
            a.click();
        });
    });

    document.querySelectorAll('.btn-copy-spec').forEach(b => {
        b.addEventListener('click', () => {
            const spec = b.getAttribute('data-spec');
            navigator.clipboard.writeText(spec).then(() => showNotification('Especificación copiada'));
        });
    });

    showNotification('Manual generado. Descargas preparadas.');
}

// ==============================================
// Análisis de Imagen
// ==============================================

async function analyzeImageDataURL(dataURL) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            const gray = new Uint8ClampedArray(canvas.width * canvas.height);

            for (let i = 0; i < data.length; i += 4) {
                gray[i / 4] = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
            }

            const sobelX = convolve(gray, canvas.width, canvas.height, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]);
            const sobelY = convolve(gray, canvas.width, canvas.height, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]);
            const edges = new Uint8ClampedArray(sobelX.length);
            for (let i = 0; i < edges.length; i++) {
                edges[i] = Math.min(255, Math.sqrt(sobelX[i]*sobelX[i] + sobelY[i]*sobelY[i]));
            }

            const threshold = 50;
            const binary = new Uint8ClampedArray(edges.length);
            for (let i = 0; i < binary.length; i++) {
                binary[i] = edges[i] > threshold ? 255 : 0;
            }

            const components = floodFill(binary, canvas.width, canvas.height);
            const filtered = components.filter(c => c.pixelCount > 100);

            const result = filtered.map((c, idx) => ({
                id: 'comp_' + idx,
                x: c.minX,
                y: c.minY,
                w: c.maxX - c.minX,
                h: c.maxY - c.minY,
                label: 'Componente ' + (idx + 1),
                pixelCount: c.pixelCount
            }));

            resolve(result);
        };
        img.src = dataURL;
    });
}

function convolve(image, width, height, kernel) {
    const result = new Float32Array(width * height);
    const kh = kernel.length;
    const kw = kernel[0].length;
    const offset = Math.floor(kh / 2);

    for (let y = offset; y < height - offset; y++) {
        for (let x = offset; x < width - offset; x++) {
            let sum = 0;
            for (let ky = 0; ky < kh; ky++) {
                for (let kx = 0; kx < kw; kx++) {
                    const px = x + kx - offset;
                    const py = y + ky - offset;
                    sum += image[py * width + px] * kernel[ky][kx];
                }
            }
            result[y * width + x] = sum;
        }
    }
    return result;
}

function floodFill(binary, width, height) {
    const visited = new Uint8ClampedArray(width * height);
    const components = [];

    for (let i = 0; i < binary.length; i++) {
        if (binary[i] === 255 && visited[i] === 0) {
            const comp = { pixels: [], minX: width, minY: height, maxX: 0, maxY: 0, pixelCount: 0 };
            const stack = [i];
            visited[i] = 1;

            while (stack.length > 0) {
                const idx = stack.pop();
                const x = idx % width;
                const y = Math.floor(idx / width);
                comp.pixels.push(idx);
                comp.minX = Math.min(comp.minX, x);
                comp.maxX = Math.max(comp.maxX, x);
                comp.minY = Math.min(comp.minY, y);
                comp.maxY = Math.max(comp.maxY, y);
                comp.pixelCount++;

                [[0,1], [1,0], [0,-1], [-1,0]].forEach(([dx, dy]) => {
                    const nx = x + dx, ny = y + dy;
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        const nidx = ny * width + nx;
                        if (binary[nidx] === 255 && visited[nidx] === 0) {
                            visited[nidx] = 1;
                            stack.push(nidx);
                        }
                    }
                });
            }
            components.push(comp);
        }
    }
    return components;
}

// ==============================================
// Creación de SVG
// ==============================================

function createSVGForComponents(components, project) {
    const svgW = 1000;
    const svgH = 600;
    const maxW = Math.max(...components.map(c => c.width_cm));
    const maxH = Math.max(...components.map(c => c.height_cm));

    let y = 20;
    let inner = '';
    components.forEach((c, idx) => {
        const w = Math.max(40, Math.round((c.width_cm / (project.dimensions.width || maxW)) * (svgW - 40)));
        const h = Math.max(30, Math.round((c.height_cm / (project.dimensions.height || maxH)) * (svgH - 40)));
        inner += '<g id="' + c.id + '">';
        inner += '<rect x="20" y="' + y + '" width="' + w + '" height="' + h + '" fill="#ffffff" stroke="#3498db" stroke-width="2" rx="6" ry="6"></rect>';
        inner += '<text x="25" y="' + (y + 20) + '" font-size="14" fill="#2c3e50">' + c.label + ' — ' + c.width_cm + '×' + c.height_cm + ' cm</text>';
        inner += '</g>';
        y += h + 20;
    });

    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + svgW + '" height="' + Math.max(y + 20, svgH) + '" viewBox="0 0 ' + svgW + ' ' + Math.max(y + 20, svgH) + '">' + inner + '</svg>';
    return svg;
}

function createSVGForComponent(c, project, index) {
    const svgW = 400;
    const svgH = 300;
    const w = Math.round((c.width_cm / project.dimensions.width) * (svgW - 20));
    const h = Math.round((c.height_cm / project.dimensions.height) * (svgH - 20));

    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + svgW + '" height="' + svgH + '" viewBox="0 0 ' + svgW + ' ' + svgH + '">';
    const svg2 = svg + '<rect x="10" y="10" width="' + w + '" height="' + h + '" fill="#e8f4f8" stroke="#3498db" stroke-width="2" rx="4"/>';
    const svg3 = svg2 + '<text x="' + (svgW/2) + '" y="' + (svgH/2) + '" text-anchor="middle" font-size="12" fill="#2c3e50">' + c.label + '</text></svg>';
    return svg3;
}

// ==============================================
// Estadísticas
// ==============================================

function updateStatistics() {
    const totalProjects = dashboardState.projects.length;
    const totalClients = new Set(dashboardState.projects.map(p => p.clientName)).size;
    const totalArea = dashboardState.projects.reduce((sum, p) => {
        const vol = (p.dimensions.width / 100) * (p.dimensions.depth / 100) * (p.dimensions.height / 100);
        return sum + vol;
    }, 0);

    const statsHtml = `
        <div class="stats-grid">
            <div class="stat-card">
                <h4>Total de Proyectos</h4>
                <p class="stat-number">${totalProjects}</p>
            </div>
            <div class="stat-card">
                <h4>Clientes Únicos</h4>
                <p class="stat-number">${totalClients}</p>
            </div>
            <div class="stat-card">
                <h4>Volumen Total (m³)</h4>
                <p class="stat-number">${totalArea.toFixed(2)}</p>
            </div>
        </div>
    `;

    const statsContainer = document.getElementById('statsContainer');
    if (statsContainer) statsContainer.innerHTML = statsHtml;
}

// ==============================================
// Filtros
// ==============================================

function filterProjects() {
    dashboardState.filteredProjects = dashboardState.projects.filter(p => {
        let match = true;
        if (dashboardState.filters.clientName && !p.clientName.toLowerCase().includes(dashboardState.filters.clientName.toLowerCase())) match = false;
        return match;
    });
}

function applyFilters() {
    const clientFilter = document.getElementById('filterClient');
    if (clientFilter) {
        dashboardState.filters.clientName = clientFilter.value;
    }
    filterProjects();
    renderProjects();
}

function clearFilters() {
    dashboardState.filters = { clientName: '', dateFrom: '', dateTo: '' };
    document.getElementById('filterClient').value = '';
    filterProjects();
    renderProjects();
}

// ==============================================
// Exportaciones
// ==============================================

function exportToJSON() {
    const data = JSON.stringify(dashboardState.projects, null, 2);
    downloadFile(data, 'proyectos_backup.json', 'application/json');
}

function exportToCSV() {
    let csv = 'Nombre,Cliente,Ancho (cm),Fondo (cm),Alto (cm),Especificaciones,Fecha\n';
    dashboardState.projects.forEach(p => {
        const date = new Date(p.timestamp).toLocaleDateString('es-ES');
        const specs = p.specifications.replace(/,/g, ';');
        csv += `"${p.projectName}","${p.clientName}",${p.dimensions.width},${p.dimensions.depth},${p.dimensions.height},"${specs}",${date}\n`;
    });
    downloadFile(csv, 'proyectos_backup.csv', 'text/csv');
}

function exportToHTML() {
    let html = '<html><head><title>Proyectos</title></head><body>';
    html += '<h1>Listado de Proyectos</h1><table border="1"><tr><th>Nombre</th><th>Cliente</th><th>Dimensiones</th><th>Especificaciones</th></tr>';
    dashboardState.projects.forEach(p => {
        html += '<tr><td>' + p.projectName + '</td><td>' + p.clientName + '</td><td>' + p.dimensions.width + 'x' + p.dimensions.depth + 'x' + p.dimensions.height + '</td><td>' + p.specifications + '</td></tr>';
    });
    html += '</table></body></html>';
    downloadFile(html, 'proyectos_backup.html', 'text/html');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function showNotification(message) {
    console.log(message);
    const notifDiv = document.createElement('div');
    notifDiv.textContent = message;
    notifDiv.style.cssText = 'position:fixed; top:20px; right:20px; background:#2ecc71; color:#fff; padding:12px 16px; border-radius:6px; font-size:14px; z-index:9999;';
    document.body.appendChild(notifDiv);
    setTimeout(() => notifDiv.remove(), 3000);
}

function clearAllData() {
    if (confirm('¿Estás seguro de que deseas eliminar TODOS los proyectos? Esta acción no se puede deshacer.')) {
        localStorage.removeItem('projects');
        dashboardState.projects = [];
        dashboardState.filteredProjects = [];
        renderProjects();
        updateStatistics();
        showNotification('Todos los proyectos han sido eliminados');
    }
}

// Inicializar al cargar
window.addEventListener('DOMContentLoaded', initDashboard);
