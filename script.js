/* ========================================
   CRUZ ROJA - JUEGO DE SEGURIDAD EN CASA
   Archivo de Lógica JavaScript
   ======================================== */

// ===== 1. VARIABLES GLOBALES DEL JUEGO =====
let score = 0;
let solvedRooms = 0;
let correctCount = 0;
let incorrectCount = 0;
const totalRoomsToSolve = 4; // Total de habitaciones
let startTime = Date.now();
let timerInterval;
const usedItems = new Set(); // Items ya utilizados
const roomItemCounts = {}; // Contador de items por habitación
const MAX_ITEMS_PER_ROOM = 4; // Máximo de items permitidos por habitación

// ===== 2. REFERENCIAS A ELEMENTOS DEL DOM =====
const draggableItems = document.querySelectorAll('.draggable-item');
const dropZones = document.querySelectorAll('.room');
const starsContainer = document.getElementById('starsContainer');
const mascotArea = document.getElementById('mascotFeedbackArea');
const mascotImg = document.getElementById('mascotImage');
const mascotDialog = document.getElementById('mascotDialog');
const finalScreen = document.getElementById('finalScreen');
const finalScore = document.getElementById('finalScore');
const finalAverage = document.getElementById('finalAverage');
const statCorrect = document.getElementById('statCorrect');
const statIncorrect = document.getElementById('statIncorrect');

// ===== 3. PANTALLA DE INICIO =====
function startGame() {
    // Ocultar pantalla de inicio
    document.getElementById('startScreen').style.display = 'none';
    // Mostrar header y juego
    document.getElementById('gameHeader').style.display = 'flex';
    document.getElementById('gameMain').style.display = 'flex';
    // Reiniciar el tiempo de inicio
    startTime = Date.now();
}

// Ocultar el juego al cargar la página
window.addEventListener('load', () => {
    document.getElementById('gameHeader').style.display = 'none';
    document.getElementById('gameMain').style.display = 'none';
});

// ===== 4. INICIALIZACIÓN DEL JUEGO =====
function initGame() {
    // Iniciar temporizador para cálculo de puntuación
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        // El tiempo se usa para calcular bonus de puntuación
    }, 1000);

    // Agregar event listeners a los elementos arrastrables
    draggableItems.forEach(item => {
        item.addEventListener('dragstart', dragStart);
        item.addEventListener('dragend', dragEnd);
    });

    // Agregar event listeners a las zonas de drop (habitaciones)
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', dragOver);
        zone.addEventListener('dragenter', dragEnter);
        zone.addEventListener('dragleave', dragLeave);
        zone.addEventListener('drop', dropItem);
    });

    // Inicializar estrellas vacías
    updateStars(0);

    // Inicializar interacciones táctiles para móviles
    initMobileInteractions();
}

// ===== 5. FUNCIONES DE DRAG AND DROP =====

// Función cuando comienza el arrastre
function dragStart(e) {
    // No permitir arrastrar items ya usados
    if (this.classList.contains('used')) {
        e.preventDefault();
        return;
    }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.id);
    this.classList.add('dragging');
}

// Función cuando termina el arrastre
function dragEnd(e) {
    this.classList.remove('dragging');
    // Remover efecto visual de todas las habitaciones
    document.querySelectorAll('.room').forEach(room => {
        room.classList.remove('drag-over');
    });
}

// Función cuando el elemento está sobre una zona válida
function dragOver(e) {
    e.preventDefault();
}

// Función cuando el elemento entra a una zona de drop
function dragEnter(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

// Función cuando el elemento sale de una zona de drop
function dragLeave(e) {
    this.classList.remove('drag-over');
}

// Función cuando se suelta el elemento en una zona
function dropItem(e) {
    e.preventDefault();
    e.stopPropagation();
    this.classList.remove('drag-over');

    const draggedItemId = e.dataTransfer.getData('text/plain');
    if (!draggedItemId) return;

    const roomId = this.id;
    const correctItems = this.getAttribute('data-correct-items');
    if (!correctItems) return;

    const correctItemsArray = correctItems.split(',').map(item => item.trim());

    // Inicializar contador de items para esta habitación si no existe
    if (!roomItemCounts[roomId]) {
        roomItemCounts[roomId] = 0;
    }

    // Verificar si la habitación ya tiene el máximo de items permitidos
    if (roomItemCounts[roomId] >= MAX_ITEMS_PER_ROOM) {
        alert('⚠️ Solo se pueden colocar 4 objetos en cada cuarto.');
        return;
    }

    // Verificar si el item es correcto para esta habitación
    const isCorrect = correctItemsArray.includes(draggedItemId);

    if (isCorrect) {
        handleSuccess(this, draggedItemId, roomId);
    } else {
        handleFailure(this, draggedItemId, roomId);
    }
}

// ===== 6. MANEJO DE RESPUESTAS CORRECTAS =====
function handleSuccess(roomElement, itemId, roomId) {
    correctCount++;
    const usedItem = document.getElementById(itemId);

    // Marcar el item como usado y ocultarlo
    usedItem.classList.add('used');
    usedItem.style.display = 'none';
    usedItems.add(itemId);

    // Incrementar el contador de items en esta habitación
    roomItemCounts[roomId]++;

    // Colocar el icono en la zona de drop
    const dropZone = roomElement.querySelector('.room-drop-zone');
    const icon = usedItem.querySelector('.item-icon').textContent;
    const placedIcon = document.createElement('div');
    placedIcon.className = 'placed-icon';
    placedIcon.textContent = icon;
    placedIcon.style.position = 'relative';
    placedIcon.style.top = 'auto';
    placedIcon.style.left = 'auto';
    placedIcon.style.transform = 'none';
    placedIcon.style.filter = 'brightness(1.2)';
    placedIcon.style.fontSize = '36px';
    dropZone.appendChild(placedIcon);

    // Mostrar feedback visual positivo
    roomElement.classList.add('success-feedback');
    showMascotReaction(true);

    // Calcular puntuación con bonus de tiempo
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const timeBonus = Math.max(0, 300 - elapsed);
    score += 100 + timeBonus;

    // Actualizar estrellas
    updateStars(Math.min(3, correctCount));

    // Remover feedback visual después de un momento
    setTimeout(() => {
        roomElement.classList.remove('success-feedback');
    }, 800);

    // Verificar si el juego ha terminado
    checkIfGameEnded();
}

// ===== 7. MANEJO DE RESPUESTAS INCORRECTAS =====
function handleFailure(roomElement, itemId, roomId) {
    incorrectCount++;
    const usedItem = document.getElementById(itemId);

    // Marcar el item como usado y ocultarlo
    usedItem.classList.add('used');
    usedItem.style.display = 'none';
    usedItems.add(itemId);

    // Incrementar el contador de items en esta habitación
    roomItemCounts[roomId]++;

    // Colocar el icono en la zona de drop (aunque sea incorrecto)
    const dropZone = roomElement.querySelector('.room-drop-zone');
    const icon = usedItem.querySelector('.item-icon').textContent;
    const placedIcon = document.createElement('div');
    placedIcon.className = 'placed-icon incorrect-icon';
    placedIcon.textContent = icon;
    placedIcon.style.position = 'relative';
    placedIcon.style.top = 'auto';
    placedIcon.style.left = 'auto';
    placedIcon.style.transform = 'none';
    placedIcon.style.filter = 'brightness(0.7) saturate(0.5)';
    placedIcon.style.opacity = '0.7';
    placedIcon.style.fontSize = '36px';
    dropZone.appendChild(placedIcon);

    // Mostrar feedback visual negativo
    roomElement.classList.add('error-feedback');
    showMascotReaction(false);

    // Penalización en puntuación
    score = Math.max(0, score - 10);

    // Remover feedback visual después de un momento
    setTimeout(() => {
        roomElement.classList.remove('error-feedback');
    }, 800);

    // Verificar si el juego ha terminado
    checkIfGameEnded();
}

// ===== 8. VERIFICAR SI EL JUEGO TERMINÓ =====
function checkIfGameEnded() {
    // El juego termina cuando todos los items han sido usados
    if (usedItems.size === draggableItems.length) {
        clearInterval(timerInterval);
        setTimeout(() => {
            showFinalScreen();
        }, 1000);
    }
}

// ===== 9. SISTEMA DE FEEDBACK DE LA MASCOTA =====
let mascotTimeout;

function showMascotReaction(isCorrect) {
    clearTimeout(mascotTimeout);
    mascotArea.classList.remove('active');
    mascotArea.classList.remove('mobile-overlay');
    void mascotArea.offsetWidth; // Forzar reflow para reiniciar animación

    // Detectar si estamos en móvil (pantalla menor a 768px)
    const isMobile = window.innerWidth <= 768;

    // Mensajes de éxito
    const successMessages = [
        "¡Muy bien hecho!",
        "¡Excelente!",
        "¡Correcto!",
        "¡Perfecto!",
        "¡Genial!",
        "¡Eres increíble!"
    ];

    // Mensajes de error
    const errorMessages = [
        "Creo que no va ahí",
        "Mmm... intenta otro lugar",
        "Ese no es el lugar correcto",
        "¡Ups! Prueba en otra habitación",
        "Casi... pero no es ahí",
        "Inténtalo de nuevo"
    ];

    if (isCorrect) {
        mascotImg.src = "pulgararriba.png";
        mascotDialog.textContent = successMessages[Math.floor(Math.random() * successMessages.length)];
        mascotDialog.className = 'mascot-dialog success';
    } else {
        mascotImg.src = "pulgarabajo.png";
        mascotDialog.textContent = errorMessages[Math.floor(Math.random() * errorMessages.length)];
        mascotDialog.className = 'mascot-dialog error';
    }

    // Si es móvil, agregar clase de overlay flotante
    if (isMobile) {
        mascotArea.classList.add('mobile-overlay');
    }

    // Mostrar la mascota con animación
    mascotArea.classList.add('active');

    // Ocultar la mascota después de 2.5 segundos en móvil, 2 segundos en desktop
    const hideDelay = isMobile ? 2500 : 2000;
    mascotTimeout = setTimeout(() => {
        mascotArea.classList.remove('active');
        if (isMobile) {
            mascotArea.classList.remove('mobile-overlay');
        }
    }, hideDelay);
}

// ===== 10. SISTEMA DE ESTRELLAS =====
function updateStars(count) {
    const stars = starsContainer.children;
    for (let i = 0; i < stars.length; i++) {
        if (i < count) {
            stars[i].classList.remove('empty');
            stars[i].classList.add('filled');
        } else {
            stars[i].classList.remove('filled');
            stars[i].classList.add('empty');
        }
    }
}

// ===== 11. PANTALLA FINAL =====
function showFinalScreen() {
    const total = correctCount + incorrectCount;
    const average = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    // Actualizar información de la pantalla final
    finalAverage.textContent = average + '%';
    statCorrect.textContent = `Correctas: ${correctCount}`;
    statIncorrect.textContent = `Incorrectas: ${incorrectCount}`;
    finalScore.textContent = `Puntuación: ${score}`;

    // Mostrar pantalla final
    finalScreen.style.display = 'flex';
}

// ===== 12. REINICIAR JUEGO =====
function restartGame() {
    location.reload();
}

// ===== 13. SISTEMA DE SELECCIÓN Y CLICK (PC Y MÓVIL) =====
// Este sistema funciona en TODOS los dispositivos
// Permite: 1) Arrastrar items, 2) Seleccionar item + click en cuarto
let selectedItem = null;

function initMobileInteractions() {
    // Esta funcionalidad funciona en PC y móvil
    // Permite seleccionar un item y hacer click en un cuarto para colocarlo

    // Agregar eventos de click a los items arrastrables
    draggableItems.forEach(item => {
        item.addEventListener('click', handleItemClick);
    });

    // Agregar eventos de click a las habitaciones
    dropZones.forEach(room => {
        room.addEventListener('click', handleRoomClick);
    });
}

// Manejar click en item (PC y móvil)
function handleItemClick(e) {
    const item = e.currentTarget;

    // No permitir seleccionar items ya usados
    if (item.classList.contains('used')) {
        return;
    }

    // Si hay un item seleccionado, deseleccionarlo
    if (selectedItem) {
        selectedItem.classList.remove('mobile-selected');
        // Quitar resaltado de todos los cuartos
        dropZones.forEach(room => {
            room.classList.remove('mobile-highlight');
        });
    }

    // Si se clickea el mismo item, deseleccionarlo
    if (selectedItem === item) {
        selectedItem = null;
        return;
    }

    // Seleccionar el nuevo item
    selectedItem = item;
    item.classList.add('mobile-selected');

    // Resaltar todos los cuartos para indicar dónde se puede colocar
    dropZones.forEach(room => {
        room.classList.add('mobile-highlight');
    });
}

// Manejar click en habitación (PC y móvil)
function handleRoomClick(e) {
    // Si no hay item seleccionado, no hacer nada
    if (!selectedItem) {
        return;
    }

    const room = e.currentTarget;
    const roomId = room.id;
    const itemId = selectedItem.id;
    const correctItems = room.getAttribute('data-correct-items');

    if (!correctItems) return;

    const correctItemsArray = correctItems.split(',').map(item => item.trim());

    // Inicializar contador de items para esta habitación si no existe
    if (!roomItemCounts[roomId]) {
        roomItemCounts[roomId] = 0;
    }

    // Verificar si la habitación ya tiene el máximo de items permitidos
    if (roomItemCounts[roomId] >= MAX_ITEMS_PER_ROOM) {
        alert('⚠️ Solo se pueden colocar 4 objetos en cada cuarto.');
        return;
    }

    // Verificar si el item es correcto para esta habitación
    const isCorrect = correctItemsArray.includes(itemId);

    if (isCorrect) {
        handleSuccess(room, itemId, roomId);
    } else {
        handleFailure(room, itemId, roomId);
    }

    // Limpiar selección
    selectedItem.classList.remove('mobile-selected');
    selectedItem = null;

    // Quitar resaltado de todos los cuartos
    dropZones.forEach(r => {
        r.classList.remove('mobile-highlight');
    });
}

// ===== 14. INICIAR EL JUEGO CUANDO LA PÁGINA CARGA =====
// Esperar a que el DOM esté completamente cargado
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}
