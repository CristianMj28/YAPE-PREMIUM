document.addEventListener('DOMContentLoaded', () => {
    // --- VARIABLES Y REFERENCIAS ---
    const validActivationCodes = ['6736', '5677', '4298', '3293', '5373838', '727373'];
    
    // Pantalla de Activación
    const activationScreen = document.getElementById('activationScreen');
    const activationCodeInput = document.getElementById('activationCode');
    const verifyActivationBtn = document.getElementById('verifyActivationBtn');
    const activationError = document.getElementById('activationError');

    // UI Principal
    const pinInputs = document.querySelectorAll('.pin-box');
    const togglePinBtn = document.getElementById('togglePinBtn');
    const loginBtn = document.getElementById('loginBtn');
    const statusMessage = document.getElementById('statusMessage');
    const userNameSpan = document.getElementById('userName');
    
    // Modal de Setup
    const setupModal = document.getElementById('setupModal');
    const setupName = document.getElementById('setupName');
    const setupPin = document.getElementById('setupPin');
    const saveSetupBtn = document.getElementById('saveSetupBtn');
    const modalError = document.getElementById('modalError');

    let isPinVisible = false;

    // --- EFECTO RIPPLE NATIVO ---
    const createRipple = (event) => {
        const button = event.currentTarget;
        const circle = document.createElement("span");
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        const rect = button.getBoundingClientRect();
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${clientX - rect.left - radius}px`;
        circle.style.top = `${clientY - rect.top - radius}px`;
        circle.classList.add("ripple");

        const ripple = button.querySelector(".ripple");
        if (ripple) ripple.remove();
        button.appendChild(circle);
    };

    document.querySelectorAll('.ripple-btn, .ripple-btn-circular, .qr-btn').forEach(btn => {
        btn.addEventListener('mousedown', createRipple);
        btn.addEventListener('touchstart', createRipple, {passive: true});
    });

    // --- SISTEMA DE ACTIVACIÓN (GATEKEEPER) ---
    const isDeviceAuthorized = localStorage.getItem('yapeDeviceAuthorized') === 'true';

    // Función para manejar el flujo una vez autorizado
    const initAppFlow = () => {
        let storedUser = localStorage.getItem('yapeAppUser');
        let storedPin = localStorage.getItem('yapeAppPin');

        if (!storedUser || !storedPin) {
            // Mostrar modal de registro
            setTimeout(() => {
                setupModal.classList.add('active');
                setupName.focus();
            }, 300);
        } else {
            // Ya registrado, mostrar datos
            userNameSpan.textContent = storedUser;
            setTimeout(() => pinInputs[0].focus(), 300);
        }
    };

    if (isDeviceAuthorized) {
        // Si ya está autorizado, ocultamos la pantalla de activación de inmediato
        activationScreen.classList.remove('active');
        initAppFlow();
    } else {
        // La pantalla de activación ya tiene la clase 'active' por defecto en el HTML
        activationCodeInput.focus();
    }

    // Botón de verificar código de acceso
    verifyActivationBtn.addEventListener('click', () => {
        const code = activationCodeInput.value.trim();
        
        if (validActivationCodes.includes(code)) {
            // Código correcto
            localStorage.setItem('yapeDeviceAuthorized', 'true');
            activationScreen.style.opacity = '0';
            setTimeout(() => {
                activationScreen.classList.remove('active');
                activationScreen.style.display = 'none';
                initAppFlow();
            }, 400);
        } else {
            // Código incorrecto
            activationError.textContent = 'Código no válido. Acceso denegado.';
            activationCodeInput.value = '';
            activationCodeInput.focus();
        }
    });

    // Permitir "Enter" en el input de activación
    activationCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') verifyActivationBtn.click();
    });

    // --- GUARDAR REGISTRO ---
    saveSetupBtn.addEventListener('click', () => {
        const nameVal = setupName.value.trim();
        const pinVal = setupPin.value.trim();

        if (nameVal === '') {
            modalError.textContent = "Ingresa tu nombre."; return;
        }
        if (pinVal.length !== 4 || isNaN(pinVal)) {
            modalError.textContent = "El PIN debe tener exactamente 4 números."; return;
        }

        localStorage.setItem('yapeAppUser', nameVal);
        localStorage.setItem('yapeAppPin', pinVal);
        
        userNameSpan.textContent = nameVal;
        setupModal.classList.remove('active');
        setTimeout(() => pinInputs[0].focus(), 300);
    });

    // --- LÓGICA DE LOS INPUTS DEL PIN ---
    pinInputs.forEach((input, index) => {
        input.addEventListener('focus', () => input.select());

        input.addEventListener('input', (e) => {
            input.value = input.value.replace(/[^0-9]/g, '');
            if (input.value !== '') {
                if (index < pinInputs.length - 1) {
                    pinInputs[index + 1].disabled = false;
                    pinInputs[index + 1].focus();
                } else {
                    input.blur();
                }
            }
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' || e.keyCode === 8) {
                if (input.value === '' && index > 0) {
                    pinInputs[index].disabled = true;
                    pinInputs[index - 1].focus();
                    pinInputs[index - 1].value = ''; 
                }
            }
        });
    });

    // --- LÓGICA DE INGRESO ---
    loginBtn.addEventListener('click', () => {
        let pinIngresado = '';
        pinInputs.forEach(input => pinIngresado += input.value);

        if (pinIngresado.length < 4) {
            statusMessage.className = 'status-message error-text';
            statusMessage.textContent = 'Ingresa los 4 dígitos.';
            return;
        }

        const storedPin = localStorage.getItem('yapeAppPin');
        if (pinIngresado === storedPin) {
            statusMessage.className = 'status-message';
            statusMessage.style.color = '#00D5A1';
            statusMessage.textContent = '¡Ingreso exitoso! Redirigiendo...';
            
            // EFECTO VISUAL DE CARGA
            loginBtn.style.opacity = '0.7';
            loginBtn.textContent = 'CARGANDO...';

            // REDIRECCIÓN AUTOMÁTICA
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);

        } else {
            statusMessage.className = 'status-message error-text';
            statusMessage.textContent = 'Clave incorrecta.';
            
            // Efecto de error y reinicio de inputs
            const container = document.getElementById('pinContainer');
            container.style.transform = 'translateX(-10px)';
            setTimeout(() => container.style.transform = 'translateX(10px)', 100);
            setTimeout(() => container.style.transform = 'translateX(0)', 200);

            pinInputs.forEach((input, i) => {
                input.value = '';
                if(i !== 0) input.disabled = true;
            });
            pinInputs[0].focus();
        }
    });
    
    // --- MOSTRAR/OCULTAR PIN ---
    togglePinBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isPinVisible = !isPinVisible;
        
        pinInputs.forEach(input => input.type = isPinVisible ? 'text' : 'password');

        const eyeIcon = document.getElementById('eye-icon');
        if (isPinVisible) {
            eyeIcon.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
        } else {
            eyeIcon.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`;
        }
    });

    // --- LOGGEO PRINCIPAL ---
    loginBtn.addEventListener('click', () => {
        let pinIngresado = '';
        pinInputs.forEach(input => pinIngresado += input.value);

        if (pinIngresado.length < 4) {
            statusMessage.className = 'status-message error-text';
            statusMessage.textContent = 'Ingresa los 4 dígitos.';
            return;
        }

        const storedPin = localStorage.getItem('yapeAppPin');
        if (pinIngresado === storedPin) {
            statusMessage.className = 'status-message';
            statusMessage.style.color = '#00D5A1';
            statusMessage.textContent = '¡Ingreso exitoso! Validando...';
            loginBtn.style.opacity = '0.7';
            loginBtn.textContent = 'CARGANDO...';
        } else {
            statusMessage.className = 'status-message error-text';
            statusMessage.textContent = 'Clave incorrecta.';
            
            const container = document.getElementById('pinContainer');
            container.style.transform = 'translateX(-10px)';
            setTimeout(() => container.style.transform = 'translateX(10px)', 100);
            setTimeout(() => container.style.transform = 'translateX(0)', 200);

            pinInputs.forEach((input, i) => {
                input.value = '';
                if(i !== 0) input.disabled = true;
            });
            pinInputs[0].focus();
        }
    });
});
