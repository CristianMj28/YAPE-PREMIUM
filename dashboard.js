document.addEventListener('DOMContentLoaded', () => {
    
    // 1. CARGAR DATOS DEL USUARIO
    const dashUserName = document.getElementById('dashUserName');
    // Recuperamos el nombre que guardamos en la pantalla de login/registro
    const storedName = localStorage.getItem('yapeAppUser');
    
    if (storedName) {
        dashUserName.textContent = storedName;
    } else {
        // Por si entran directamente sin loguearse
        dashUserName.textContent = 'Edilson';
    }

    // 2. EFECTO RIPPLE (Onda táctil)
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

    document.querySelectorAll('.ripple-btn').forEach(btn => {
        btn.addEventListener('mousedown', createRipple);
        btn.addEventListener('touchstart', createRipple, {passive: true});
    });

    // 3. LÓGICA MOSTRAR/OCULTAR SALDO
    const toggleSaldoBtn = document.getElementById('toggleSaldoBtn');
    const saldoText = document.getElementById('saldoText');
    const saldoIcon = document.getElementById('saldoIcon');
    let isSaldoVisible = false;

    // Saldo simulado
    const userBalance = "Bs. 1,250.00";

    toggleSaldoBtn.addEventListener('click', () => {
        isSaldoVisible = !isSaldoVisible;

        if (isSaldoVisible) {
            saldoText.textContent = userBalance;
            saldoText.style.color = '#7A288A';
            saldoText.style.fontSize = '22px';
            // Icono Ojo Cerrado
            saldoIcon.innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            `;
        } else {
            saldoText.textContent = "Mostrar saldo";
            saldoText.style.color = '#333';
            saldoText.style.fontSize = '18px';
            // Icono Ojo Abierto
            saldoIcon.innerHTML = `
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            `;
        }
    });

    // 4. LÓGICA ACORDEÓN (Pagos frecuentes)
    const pagosFrecuentesBtn = document.getElementById('pagosFrecuentesBtn');
    const pagosContent = document.getElementById('pagosContent');
    const accChevron = document.getElementById('accChevron');
    let isAccordionOpen = false;

    pagosFrecuentesBtn.addEventListener('click', (e) => {
        // Prevenir que el ripple bloquee el click
        isAccordionOpen = !isAccordionOpen;
        
        if (isAccordionOpen) {
            pagosContent.classList.add('open');
            accChevron.style.transform = 'rotate(180deg)';
        } else {
            pagosContent.classList.remove('open');
            accChevron.style.transform = 'rotate(0deg)';
        }
    });
});
