export function initHomeModule(container, onLoginSuccess) {
  container.innerHTML = `
    <div class="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-brand-light animate-fade-in">
      <div class="max-w-md w-full text-center space-y-8">
        
        <!-- Título Principal -->
        <div class="space-y-2">
          <h1 class="text-4xl font-black text-gray-900 tracking-tight">ZarandeArte</h1>
          <p class="text-xs text-gray-500 uppercase tracking-widest font-semibold">Sistema de Control y Gestión</p>
        </div>

        <!-- Tarjeta del Bloque -->
        <div id="card-bloque" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-left space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold px-2.5 py-1 bg-brand-light text-gray-600 rounded-lg">Acceso Protegido</span>
            <i class="fa-solid fa-lock text-brand-green"></i>
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-800">Bloque de Ada y Yesid</h2>
            <p class="text-xs text-gray-400 mt-0.5">Ingresa el código de acceso para continuar.</p>
          </div>

          <!-- Campo de PIN visible desde el inicio -->
          <div id="pin-container" class="pt-4 border-t border-gray-100 space-y-3">
            <div class="relative">
              <input 
                type="password" 
                id="input-pin" 
                inputmode="numeric"
                pattern="[0-9]*"
                placeholder="••••" 
                maxlength="4"
                autocomplete="one-time-code"
                class="w-full bg-gray-50 border border-gray-200 rounded-xl pl-3 pr-10 py-3 text-base text-center tracking-[0.35em] font-bold text-gray-800 placeholder:tracking-widest focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 transition-all"
              />
              <button
                id="btn-toggle-pin"
                type="button"
                aria-label="Mostrar u ocultar código"
                class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 flex items-center justify-center transition-colors">
                <i class="fa-regular fa-eye text-sm"></i>
              </button>
            </div>
            <button 
              id="btn-verificar-pin" 
              class="hidden w-full bg-brand-green hover:bg-brand-green/90 text-white text-sm font-bold px-5 py-3 rounded-xl transition-transform active:scale-95 shadow-sm">
              Entrar
            </button>
            <p id="error-pin" class="text-xs text-brand-red hidden font-medium">Código incorrecto. Intenta de nuevo.</p>
          </div>
        </div>

      </div>
    </div>
  `;

  const inputPin = container.querySelector('#input-pin');
  const btnTogglePin = container.querySelector('#btn-toggle-pin');
  const btnVerificar = container.querySelector('#btn-verificar-pin');
  const errorPin = container.querySelector('#error-pin');

  inputPin.focus();

  // Mostrar / ocultar PIN
  btnTogglePin.addEventListener('click', () => {
    const esPassword = inputPin.type === 'password';
    inputPin.type = esPassword ? 'text' : 'password';
    btnTogglePin.innerHTML = esPassword
      ? '<i class="fa-regular fa-eye-slash text-sm"></i>'
      : '<i class="fa-regular fa-eye text-sm"></i>';
    inputPin.focus();
  });

  // Lógica de validación del PIN
  const verificarAcceso = () => {
    const pinIngresado = inputPin.value.trim();
    if (pinIngresado === '2026') {
      onLoginSuccess();
    } else {
      errorPin.classList.remove('hidden');
      inputPin.classList.add('border-brand-red', 'focus:border-brand-red', 'focus:ring-brand-red/20');
      inputPin.classList.remove('border-gray-200', 'focus:border-brand-green', 'focus:ring-brand-green/20');
      inputPin.value = '';
      inputPin.focus();
    }
  };

  // Limpiar error al escribir y auto-validar al completar 4 dígitos
  inputPin.addEventListener('input', () => {
    errorPin.classList.add('hidden');
    inputPin.classList.remove('border-brand-red', 'focus:border-brand-red', 'focus:ring-brand-red/20');
    inputPin.classList.add('border-gray-200', 'focus:border-brand-green', 'focus:ring-brand-green/20');

    if (inputPin.value.trim().length === 4) {
      verificarAcceso();
    }
  });

  btnVerificar.addEventListener('click', () => {
    verificarAcceso();
  });

  inputPin.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      verificarAcceso();
    }
  });
}