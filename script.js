// ==============================================
// Gestión de Proyecto - Script Principal
// ==============================================

// Estado del formulario
const formState = {
    projectName: '',
    clientName: '',
    projectDescription: '',
    renderFile: null,
    renderFileName: '',
    renderFileData: null,
    viewType: 'elevation',
    width: 0,
    depth: 0,
    height: 0,
    specifications: ''
};

// Elementos del DOM
const projectForm = document.getElementById('projectForm');
const renderFileInput = document.getElementById('renderFile');
const fileUploadLabel = document.querySelector('.file-upload-label');
const filePreview = document.getElementById('filePreview');
const fileName = document.getElementById('fileName');
const widthInput = document.getElementById('width');
const depthInput = document.getElementById('depth');
const heightInput = document.getElementById('height');
const volumeDisplay = document.getElementById('volumeDisplay');
const specificationsInput = document.getElementById('specifications');
const charCount = document.getElementById('charCount');
const summaryContent = document.getElementById('summaryContent');

// ==============================================
// Funciones de Manejo de Archivo
// ==============================================

/**
 * Maneja la carga de archivo (renderizado)
 */
renderFileInput.addEventListener('change', handleFileUpload);

/**
 * Maneja el arrastre de archivos
 */
fileUploadLabel.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileUploadLabel.style.borderColor = '#e74c3c';
    fileUploadLabel.style.backgroundColor = 'rgba(231, 76, 60, 0.05)';
});

fileUploadLabel.addEventListener('dragleave', () => {
    fileUploadLabel.style.borderColor = '#3498db';
    fileUploadLabel.style.backgroundColor = 'rgba(52, 152, 219, 0.05)';
});

fileUploadLabel.addEventListener('drop', (e) => {
    e.preventDefault();
    fileUploadLabel.style.borderColor = '#3498db';
    fileUploadLabel.style.backgroundColor = 'rgba(52, 152, 219, 0.05)';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        renderFileInput.files = files;
        handleFileUpload({ target: { files: files } });
    }
});

/**
 * Procesa el archivo seleccionado
 */
function handleFileUpload(event) {
    const file = event.target.files[0];
    
    if (!file) return;

    // Validar tamaño
    if (file.size > 10 * 1024 * 1024) {
        showError('El archivo no debe exceder 10MB');
        renderFileInput.value = '';
        return;
    }

    // Validar tipo
    const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
        showError('Solo se permiten archivos JPG, PNG o PDF');
        renderFileInput.value = '';
        return;
    }

    formState.renderFile = file;
    formState.renderFileName = file.name;

    // Mostrar preview si es imagen
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            filePreview.innerHTML = `<img src="${e.target.result}" alt="Preview del render">`;
            filePreview.classList.remove('hidden');
            // Guardar image data (DataURL) para poder analizarla desde el dashboard
            formState.renderFileData = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        filePreview.classList.add('hidden');
        formState.renderFileData = null;
    }

    // Mostrar nombre del archivo
    fileName.textContent = `✓ Archivo seleccionado: ${file.name}`;
    fileName.style.display = 'block';

    updateSummary();
}

// ==============================================
// Funciones de Dimensiones
// ==============================================

/**
 * Actualiza el volumen cuando cambian las dimensiones
 */
function updateVolume() {
    const width = parseFloat(widthInput.value) || 0;
    const depth = parseFloat(depthInput.value) || 0;
    const height = parseFloat(heightInput.value) || 0;

    const volume = width * depth * height;
    
    formState.width = width;
    formState.depth = depth;
    formState.height = height;

    volumeDisplay.textContent = volume.toFixed(2);
    updateSummary();
}

widthInput.addEventListener('change', updateVolume);
depthInput.addEventListener('change', updateVolume);
heightInput.addEventListener('change', updateVolume);

// ==============================================
// Funciones de Especificaciones
// ==============================================

/**
 * Actualiza el contador de caracteres
 */
specificationsInput.addEventListener('input', (e) => {
    const count = e.target.value.length;
    charCount.textContent = Math.min(count, 5000);
    formState.specifications = e.target.value;
    updateSummary();
});

// Limitar a 5000 caracteres
specificationsInput.addEventListener('keypress', (e) => {
    if (e.target.value.length >= 5000 && e.key !== 'Backspace' && e.key !== 'Delete') {
        e.preventDefault();
    }
});

// ==============================================
// Funciones de Actualización en Tiempo Real
// ==============================================

/**
 * Actualiza el estado del formulario en tiempo real
 */
document.getElementById('projectName').addEventListener('input', (e) => {
    formState.projectName = e.target.value;
    updateSummary();
});

document.getElementById('clientName').addEventListener('input', (e) => {
    formState.clientName = e.target.value;
    updateSummary();
});

document.getElementById('projectDescription').addEventListener('input', (e) => {
    formState.projectDescription = e.target.value;
    updateSummary();
});

// Tipo de vista (plan / elevation)
const viewTypeSelect = document.getElementById('viewType');
if (viewTypeSelect) {
    viewTypeSelect.addEventListener('change', (e) => {
        formState.viewType = e.target.value;
        updateSummary();
    });
}

// ==============================================
// Funciones de Resumen
// ==============================================

/**
 * Actualiza el resumen visual del proyecto
 */
function updateSummary() {
    if (!formState.projectName && !formState.clientName && formState.width === 0) {
        summaryContent.innerHTML = '<p class="summary-placeholder">Se mostrará un resumen cuando complete el formulario...</p>';
        return;
    }

    let summaryHTML = '';

    // Información Básica
    if (formState.projectName) {
        summaryHTML += `
            <div class="summary-item">
                <h3>Proyecto</h3>
                <p>${formState.projectName}</p>
            </div>
        `;
    }

    if (formState.clientName) {
        summaryHTML += `
            <div class="summary-item">
                <h3>Cliente</h3>
                <p>${formState.clientName}</p>
            </div>
        `;
    }

    // Dimensiones
    if (formState.width > 0 || formState.depth > 0 || formState.height > 0) {
        summaryHTML += `
            <div class="summary-item">
                <h3>Dimensiones</h3>
                <p>
                    Frente: ${formState.width} cm<br>
                    Fondo: ${formState.depth} cm<br>
                    Altura: ${formState.height} cm
                </p>
            </div>
        `;
    }

    // Volumen
    const volume = (formState.width * formState.depth * formState.height).toFixed(2);
    if (volume > 0) {
        summaryHTML += `
            <div class="summary-item">
                <h3>Volumen</h3>
                <p>${volume} cm³</p>
            </div>
        `;
    }

    // Archivo Render
    if (formState.renderFileName) {
        summaryHTML += `
            <div class="summary-item">
                <h3>Archivo Render</h3>
                <p>✓ ${formState.renderFileName}</p>
            </div>
        `;
    }

    // Especificaciones
    if (formState.specifications) {
        const specPreview = formState.specifications.substring(0, 80) + (formState.specifications.length > 80 ? '...' : '');
        summaryHTML += `
            <div class="summary-item">
                <h3>Especificaciones</h3>
                <p>${specPreview}</p>
            </div>
        `;
    }

    if (summaryHTML === '') {
        summaryContent.innerHTML = '<p class="summary-placeholder">Se mostrará un resumen cuando complete el formulario...</p>';
    } else {
        summaryContent.innerHTML = summaryHTML;
    }
}

// ==============================================
// Funciones de Validación y Envío
// ==============================================

/**
 * Valida que los campos requeridos estén completos
 */
function validateForm() {
    const projectName = document.getElementById('projectName').value.trim();
    const clientName = document.getElementById('clientName').value.trim();
    const width = parseFloat(widthInput.value);
    const depth = parseFloat(depthInput.value);
    const height = parseFloat(heightInput.value);
    const specifications = specificationsInput.value.trim();

    const errors = [];

    if (!projectName) errors.push('El nombre del proyecto es requerido');
    if (!clientName) errors.push('El nombre del cliente es requerido');
    if (width <= 0) errors.push('El frente debe ser mayor a 0');
    if (depth <= 0) errors.push('El fondo debe ser mayor a 0');
    if (height <= 0) errors.push('La altura debe ser mayor a 0');
    if (!formState.renderFile) errors.push('Debe subir un archivo de render');
    if (!specifications) errors.push('Las especificaciones son requeridas');

    return errors;
}

/**
 * Muestra un mensaje de error
 */
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    const formHeader = document.querySelector('.form-header');
    formHeader.appendChild(errorDiv);

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

/**
 * Muestra un mensaje de éxito
 */
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message show';
    successDiv.innerHTML = `<strong>✓ Éxito:</strong> ${message}`;
    
    const form = document.querySelector('.project-form');
    form.insertBefore(successDiv, form.firstChild);

    setTimeout(() => {
        successDiv.remove();
    }, 4000);
}

// ==============================================
// Manejo del Envío del Formulario
// ==============================================

projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validar
    const errors = validateForm();
    if (errors.length > 0) {
        errors.forEach(error => showError(error));
        return;
    }

    try {
        // Crear objeto FormData para enviar archivo
        const formData = new FormData();
        
        // Agregar datos del formulario
        formData.append('projectName', document.getElementById('projectName').value);
        formData.append('clientName', document.getElementById('clientName').value);
        formData.append('projectDescription', document.getElementById('projectDescription').value);
        formData.append('width', widthInput.value);
        formData.append('depth', depthInput.value);
        formData.append('height', heightInput.value);
        formData.append('volume', (parseFloat(widthInput.value) * parseFloat(depthInput.value) * parseFloat(heightInput.value)).toFixed(2));
        formData.append('specifications', specificationsInput.value);
        formData.append('renderFile', formState.renderFile);
        formData.append('timestamp', new Date().toISOString());

        // Guardar en localStorage (JSON sin archivo)
        saveToLocalStorage();

        // Log de datos para verificación
        console.log('Proyecto guardado:', {
            projectName: document.getElementById('projectName').value,
            clientName: document.getElementById('clientName').value,
            dimensions: {
                width: widthInput.value,
                depth: depthInput.value,
                height: heightInput.value
            },
            volume: (parseFloat(widthInput.value) * parseFloat(depthInput.value) * parseFloat(heightInput.value)).toFixed(2),
            renderFile: formState.renderFileName,
            specifications: specificationsInput.value.substring(0, 100) + '...'
        });

        showSuccess('¡Proyecto guardado correctamente!');

        // Resetear después de 2 segundos
        setTimeout(() => {
            projectForm.reset();
            filePreview.classList.add('hidden');
            fileName.textContent = '';
            fileName.style.display = 'none';
            volumeDisplay.textContent = '0';
            charCount.textContent = '0';
            formState.renderFile = null;
            formState.renderFileName = '';
            formState.renderFileData = null;
            updateSummary();
        }, 2000);

    } catch (error) {
        showError('Error al guardar el proyecto: ' + error.message);
        console.error('Error:', error);
    }
});

// ==============================================
// Almacenamiento Local
// ==============================================

/**
 * Guarda el proyecto en localStorage
 */
function saveToLocalStorage() {
    const projects = JSON.parse(localStorage.getItem('projects')) || [];
    
    const projectData = {
        id: Date.now(),
        projectName: document.getElementById('projectName').value,
        clientName: document.getElementById('clientName').value,
        projectDescription: document.getElementById('projectDescription').value,
        dimensions: {
            width: parseFloat(widthInput.value),
            depth: parseFloat(depthInput.value),
            height: parseFloat(heightInput.value),
            unit: 'cm'
        },
        volume: (parseFloat(widthInput.value) * parseFloat(depthInput.value) * parseFloat(heightInput.value)).toFixed(2),
        specifications: specificationsInput.value,
        renderFileName: formState.renderFileName,
        renderFileData: formState.renderFileData || null,
        viewType: (document.getElementById('viewType') ? document.getElementById('viewType').value : 'elevation'),
        timestamp: new Date().toISOString(),
        createdAt: new Date().toLocaleString('es-ES')
    };

    projects.push(projectData);
    localStorage.setItem('projects', JSON.stringify(projects));
}

/**
 * Carga proyectos desde localStorage
 */
function loadProjectsFromLocalStorage() {
    const projects = JSON.parse(localStorage.getItem('projects')) || [];
    console.log(`${projects.length} proyecto(s) guardado(s) en el sistema.`);
    return projects;
}

/**
 * Exporta proyectos a JSON
 */
function exportProjectsAsJSON() {
    const projects = loadProjectsFromLocalStorage();
    const dataStr = JSON.stringify(projects, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `proyectos_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// ==============================================
// Inicialización
// ==============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Interfaz de Gestión de Proyectos cargada correctamente');
    
    // Cargar proyectos existentes al iniciar
    const existingProjects = loadProjectsFromLocalStorage();
    
    // Crear botón para acceder a proyectos guardados
    const projectForm = document.querySelector('.project-form');
    if (existingProjects.length > 0) {
        const projectsLink = document.createElement('div');
        projectsLink.style.cssText = 'text-align: center; margin-top: 20px; padding: 15px; background: rgba(39, 174, 96, 0.1); border-radius: 6px;';
        projectsLink.innerHTML = `
            <p style="color: #27ae60; margin-bottom: 10px;">
                Tienes <strong>${existingProjects.length}</strong> proyecto(s) guardado(s)
            </p>
            <button type="button" id="viewProjects" class="btn btn-secondary" style="margin-right: 10px;">
                Ver Proyectos
            </button>
            <button type="button" id="exportProjects" class="btn btn-secondary">
                Exportar JSON
            </button>
        `;
        projectForm.appendChild(projectsLink);

        document.getElementById('viewProjects').addEventListener('click', showProjectsModal);
        document.getElementById('exportProjects').addEventListener('click', exportProjectsAsJSON);
    }
});

// ==============================================
// Modal de Proyectos Guardados
// ==============================================

/**
 * Muestra un modal con los proyectos guardados
 */
function showProjectsModal() {
    const projects = loadProjectsFromLocalStorage();
    
    if (projects.length === 0) {
        alert('No hay proyectos guardados');
        return;
    }

    let modalContent = '<h2>Proyectos Guardados</h2>';
    modalContent += '<div style="max-height: 400px; overflow-y: auto;">';

    projects.forEach((project, index) => {
        modalContent += `
            <div style="padding: 15px; border: 1px solid #bdc3c7; margin-bottom: 10px; border-radius: 6px; background: #f9f9f9;">
                <strong>Proyecto ${index + 1}: ${project.projectName}</strong><br>
                Cliente: ${project.clientName}<br>
                Dimensiones: ${project.dimensions.width} x ${project.dimensions.depth} x ${project.dimensions.height} cm<br>
                Volumen: ${project.volume} cm³<br>
                Guardado: ${project.createdAt}
            </div>
        `;
    });

    modalContent += '</div>';

    // Crear modal simple
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        background: white;
        padding: 30px;
        border-radius: 12px;
        max-width: 600px;
        width: 90%;
        box-shadow: 0 5px 25px rgba(0, 0, 0, 0.3);
    `;

    content.innerHTML = modalContent;
    content.innerHTML += `
        <div style="margin-top: 20px; text-align: right;">
            <button onclick="this.closest('div').parentElement.remove()" class="btn btn-primary">Cerrar</button>
        </div>
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}
