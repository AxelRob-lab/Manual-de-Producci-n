# 📋 Sistema de Gestión de Proyectos

## 🎯 Descripción

Sistema completo para gestionar proyectos de diseño y producción con interfaz intuitiva y dashboard avanzado.

## 📁 Archivos Incluidos

### Formulario de Proyectos
- **index.html** - Formulario para crear nuevos proyectos
- **styles.css** - Estilos del formulario
- **script.js** - Lógica del formulario

### Dashboard
- **index.html** - Panel de control principal
- **dashboard-styles.css** - Estilos del dashboard
- **dashboard-script.js** - Lógica del dashboard

## 🚀 Características

### Formulario de Proyecto
✅ Información básica (nombre, cliente, descripción)  
✅ Carga de archivos de render (imagen/PDF)  
✅ Dimensiones en centímetros (frente, fondo, altura)  
✅ Cálculo automático de volumen  
✅ Campo de especificaciones detalladas  
✅ Validación en tiempo real  
✅ Guardado automático en localStorage  
✅ Vista previa de proyecto en resumen  

### Dashboard
✅ **Menú de Navegación** - Acceso a todas las funcionalidades  
✅ **Consulta de Proyectos** - Vista de todos los proyectos guardados  
✅ **Estadísticas** - Análisis completo de datos  
✅ **Búsqueda y Filtros** - Filtrado avanzado por criterios  
✅ **Exportación** - JSON, CSV y Reporte HTML  
✅ **Visualización Modal** - Detalles completos de cada proyecto  
✅ **Gestión** - Eliminar proyectos  
✅ **Responsive** - Funciona en cualquier dispositivo  

## 📊 Menú del Dashboard

1. **📋 Todos los Proyectos** - Visualización de todos los proyectos
2. **📊 Estadísticas** - Análisis y gráficos
3. **➕ Crear Proyecto** - Acceso directo al formulario
4. **🔍 Buscar y Filtrar** - Búsqueda avanzada
5. **📥 Exportar Datos** - Descarga en múltiples formatos

## 💾 Almacenamiento

Todos los datos se guardan localmente en **localStorage** del navegador:
- Proyectos se guardan automáticamente
- No requiere servidor
- Los datos persisten entre sesiones

## 🎨 Datos Capturados por Proyecto

- **Nombre del Proyecto**
- **Nombre del Cliente**
- **Descripción Breve**
- **Dimensiones** (Frente, Fondo, Altura en cm)
- **Volumen** (Calculado automáticamente)
- **Especificaciones Detalladas** (Materiales, acabados, iluminación)
- **Archivo de Render** (Nombre del archivo subido)
- **Fecha de Creación**

## 📈 Estadísticas Disponibles

- Total de proyectos
- Volumen promedio
- Clientes únicos
- Volumen total
- Dimensiones promedio
- Lista de clientes

## 🔄 Cómo Usar

### Crear un Proyecto
1. Abre `index.html`
2. Completa todos los campos requeridos
3. Sube un archivo de render (opcional en el formulario)
4. Haz clic en "Guardar Proyecto"

### Consultar Proyectos
1. Abre `index.html`
2. Verás todos los proyectos en la pestaña "Todos los Proyectos"
3. Haz clic en una tarjeta para ver detalles completos
4. Usa la búsqueda para filtrar rápidamente

### Filtrar Proyectos
1. Ve a "Buscar y Filtrar" en el dashboard
2. Ingresa criterios de búsqueda
3. Haz clic en "Aplicar Filtros"
4. O usa la búsqueda rápida en la barra superior

### Exportar Datos
1. Ve a "Exportar Datos" en el dashboard
2. Elige el formato deseado:
   - **JSON** - Para importar/exportar datos
   - **CSV** - Para abrir en Excel
   - **HTML** - Reporte completo imprimible

## 🛠️ Tecnologías Utilizadas

- **HTML5** - Estructura
- **CSS3** - Diseño y animaciones
- **JavaScript Vanilla** - Funcionalidad
- **localStorage** - Almacenamiento de datos

## 📱 Compatibilidad

- ✅ Chrome/Edge (Recomendado)
- ✅ Firefox
- ✅ Safari
- ✅ Navegadores móviles
- ✅ Tablets

## ⚙️ Requisitos del Sistema

- Navegador moderno con soporte para:
  - localStorage
  - FileReader API
  - ES6 JavaScript

## 📝 Notas Importantes

- Los datos se guardan en localStorage (límite ~5MB)
- Para transferir datos entre dispositivos, usa la exportación JSON
- Los archivos de render se guardan como referencia (solo el nombre)
- Se recomienda hacer backups regulares usando la exportación

## 🔐 Privacidad y Seguridad

- Todos los datos se guardan localmente en tu navegador
- No se envía información a servidores externos
- Los datos son privados y solo accesibles en este navegador/dispositivo

## 🐛 Solución de Problemas

**P: ¿Por qué no veo mis proyectos guardados?**
A: Asegúrate de estar usando el mismo navegador y computadora donde guardaste los datos.

**P: ¿Puedo recuperar un proyecto eliminado?**
A: No, una vez eliminado no se puede recuperar. Se recomienda hacer backups con la exportación.

**P: ¿Cuántos proyectos puedo guardar?**
A: Depende del tamaño de los datos, pero localStorage soporta ~5MB de datos por dominio.

---

**Versión:** 1.0  
**Última Actualización:** Noviembre 2025  
**Autor:** Sistema de Gestión de Proyectos
