document.addEventListener('DOMContentLoaded', function() {
    // Sistema de estados global
    const state = {
        activeModal: null, // 'video' | 'text' | null
        activeContent: null, // ID do conteúdo ativo
        currentDevice: detectDevice(),
        modalLock: false, // true se o modal foi aberto por clique e deve permanecer aberto
        scrollPosition: 0,
        lastInteractionWasClick: false // Adiciona um estado para rastrear a última interação
    };

    // Elementos DOM
    const DOM = {
        textos: {
            historia: document.getElementById('historia').innerHTML,
            principios: document.getElementById('principios').innerHTML,
            espirito: document.getElementById('espirito').innerHTML,
            virtudes: document.getElementById('virtudes').innerHTML,
            juramento: document.getElementById('juramento').innerHTML
        },
        textItems: document.querySelectorAll('.grupo-textos .texto-destaque'),
        videoLinks: document.querySelectorAll('.tecnica-link'),
        janelas: {
            video1: document.getElementById('janela1'),
            video2: document.getElementById('janela2'),
            video3: document.getElementById('janela3'),
            video4: document.getElementById('janela4'),
            text: document.getElementById('janela5')
        },
        textoContainer: document.getElementById('textoContainer')
    };

    // Detecção inicial de dispositivo
    function detectDevice() {
        const width = window.innerWidth;
        if (width <= 768) return 'mobile';
        if (width <= 1024) return 'tablet';
        return 'desktop';
    }

    // Monitorar mudanças de tamanho
    window.addEventListener('resize', throttle(function() {
        const newDevice = detectDevice();
        if (newDevice !== state.currentDevice) {
            state.currentDevice = newDevice;
            closeModal(true); // Força o fechamento ao mudar de dispositivo
            setupEventListeners(); // Reconfigura os listeners
        }
    }, 200));

    // Função throttle para otimizar o resize
    function throttle(fn, wait) {
        let time = Date.now();
        return function() {
            if ((time + wait - Date.now()) < 0) {
                fn();
                time = Date.now();
            }
        };
    }

    // Sistema de modais unificado
    function openModal(type, contentId, clickedElement = null, isHover = false) {
        // Se for mobile/tablet, sempre abre o modal mobile e trava.
        if (state.currentDevice !== 'desktop') {
            state.scrollPosition = window.scrollY; // Salva a posição de rolagem
            
            // Toggle logic for mobile/tablet
           if (state.activeModal === type && state.activeContent === contentId) {
    if (!isHover) {
        // Se o modal atual foi aberto por hover, o clique agora deve "travar" e manter aberto
        if (!state.modalLock && !state.lastInteractionWasClick) {
            state.modalLock = true;
            state.lastInteractionWasClick = true;
            return; // Mantém o modal aberto e apenas altera o estado de bloqueio
        } else {
            // Se já estava bloqueado por clique, então é um toggle: fecha
            closeModal(true);
            return;
        }
    }
    if (isHover && state.modalLock) {
        return;
    }
}


            createMobileModal(type, contentId);
            state.activeModal = type;
            state.activeContent = contentId;
            state.modalLock = true; // Bloqueia para mobile/tablet (sempre por clique)
            state.lastInteractionWasClick = true; // Marca como clique
            resetActiveStates(); // Remove destaque de outros
            if (clickedElement) { // Aplica destaque ao clicado
                clickedElement.classList.add('active');
            }
            return;
        }

        // === Lógica para Desktop ===

        // 1. Caso de fechar o modal atual (toggle ou novo acionamento)
       if (state.activeModal === type && state.activeContent === contentId) {
    if (!isHover) {
        // Se o modal estiver aberto por hover, o clique deve travá-lo (fixar)
        if (!state.modalLock && !state.lastInteractionWasClick) {
            state.modalLock = true;
            state.lastInteractionWasClick = true;
            return; // Apenas fixa o modal, não fecha
        } else {
            // Se já estava travado por clique, então sim, é toggle: fecha
            closeModal(true);
            return;
        }
    }
    // Se hover e já está travado por clique, não faz nada
    if (isHover && state.modalLock) {
        return;
    }
}

        
        // 2. Caso de abrir um novo modal ou um modal diferente
        // Se já existe um modal ativo, fecha antes de abrir o novo
        if (state.activeModal && (state.activeContent !== contentId || state.activeModal !== type)) {
             closeModal(true); // Força o fechamento imediato para novo conteúdo
        }
        
        state.activeModal = type;
        state.activeContent = contentId;
        
        // Ativar o elemento clicado/hovered visualmente
        resetActiveStates();
        if (clickedElement) {
            clickedElement.classList.add('active');
        }

        createDesktopModal(type, contentId, isHover);
        
        // Atualiza o estado de bloqueio e interação
        if (!isHover) { // Se foi um clique
            state.modalLock = true;
            state.lastInteractionWasClick = true;
        } else { // Se foi um hover
            state.modalLock = false; // Hover não "trava" o modal
            state.lastInteractionWasClick = false;
        }
    }

    function createMobileModal(type, contentId) {
        // Remove qualquer modal mobile existente antes de criar um novo
        const existingMobileModal = document.querySelector('.mobile-modal');
        if (existingMobileModal) {
            existingMobileModal.remove();
        }
        const existingCloseBtn = document.querySelector('.modal-close-btn');
        if (existingCloseBtn) {
            existingCloseBtn.remove();
        }

        const modal = document.createElement('div');
        modal.className = 'mobile-modal';
        modal.dataset.modalType = type;
        
        if (type === 'video') {
            // URL corrigida para embed do YouTube (use https e formato de embed correto)
            modal.innerHTML = `
                <div class="mobile-video-container">
                    <iframe src="https://www.youtube.com/embed/${contentId}?autoplay=1&mute=1"
                            frameborder="0" allowfullscreen></iframe>
                </div>`;
        } else {
            modal.innerHTML = `
                <div class="mobile-text-container">
                    ${DOM.textos[contentId]}
                </div>`;
        }
        
        document.body.appendChild(modal);
        document.body.classList.add('no-scroll');
        
        // Botão de fechar
        const closeBtn = document.createElement('button');
        closeBtn.className = 'modal-close-btn';
        closeBtn.innerHTML = '×';
        closeBtn.addEventListener('click', closeModal); // Adiciona o listener de click diretamente aqui
        document.body.appendChild(closeBtn);
    }

    function createDesktopModal(type, contentId, isHover) {
        let targetJanela = null;
        if (type === 'video') {
            // Encontra a janela de vídeo correta com base no data-video do grupo
            const videoGroup = document.querySelector(`.grupo-tecnicas[data-video="${contentId}"]`);
            if (videoGroup) {
                const videoLink = videoGroup.querySelector('.tecnica-link');
                if (videoLink) {
                    const videoWindowId = videoLink.getAttribute('aria-controls');
                    targetJanela = document.getElementById(videoWindowId);
                }
            }
        } else { // type === 'text'
            targetJanela = DOM.janelas.text;
        }

        if (targetJanela) {
            Object.values(DOM.janelas).forEach(janela => {
                if (janela !== targetJanela) {
                    janela.classList.remove('visible');
                    janela.classList.remove('hover');
                    const iframe = janela.querySelector('iframe');
                    if (iframe) iframe.src = '';
                }
            });

            if (type === 'video') {
                // URL corrigida para embed do YouTube (use https e formato de embed correto)
                targetJanela.innerHTML = `
                    <iframe src="https://www.youtube.com/embed/${contentId}?autoplay=1&mute=1"
                            frameborder="0" allowfullscreen></iframe>`;
            } else {
                DOM.textoContainer.innerHTML = DOM.textos[contentId];
            }
            
            targetJanela.classList.add('visible');
            if (isHover) {
                targetJanela.classList.add('hover');
            } else {
                targetJanela.classList.remove('hover'); // Garante que a classe hover é removida se for aberto por clique
            }
        }
    }

    function closeModal(force = false) {
        // Se force for true (ex: redimensionamento, novo modal sendo aberto), fecha sem verificar modalLock.
        // Se não for force, e for desktop e o modal estiver "travado" por clique, não fecha via clique fora/ESC ainda.
        if (state.currentDevice === 'desktop' && state.modalLock && !force && state.lastInteractionWasClick) {
            // Não fechar se foi aberto por clique e não é uma ação de forçar fechamento
            // ou se o clique for dentro do modal ou no link que o abriu (tratado no event listener geral)
            return;
        }
        
        // Para mobile/tablet, o botão de fechar ou clique fora sempre fecha
        if (state.currentDevice !== 'desktop' && !force) {
            // Apenas fechar se o evento de clique não for no próprio botão de fechar,
            // pois o listener do botão de fechar já chama closeModal() diretamente
            // Ou se for um clique fora do modal
            const mobileModal = document.querySelector('.mobile-modal');
            const closeBtn = document.querySelector('.modal-close-btn');
            if (event && event.target !== closeBtn && mobileModal && mobileModal.contains(event.target)) {
                 return; // Se clicou dentro do modal mobile, não fecha (exceto no botão X)
            }
        }


        // Mobile/Tablet
        const mobileModal = document.querySelector('.mobile-modal');
        if (mobileModal) {
            const iframe = mobileModal.querySelector('iframe');
            if (iframe) iframe.src = ''; // Stop video
            mobileModal.remove();
        }
        
        const closeBtn = document.querySelector('.modal-close-btn');
        if (closeBtn) closeBtn.remove();
        
        // Desktop
        Object.values(DOM.janelas).forEach(janela => {
            janela.classList.remove('visible');
            janela.classList.remove('hover');
            const iframe = janela.querySelector('iframe');
            if (iframe) iframe.src = ''; // Stop video
        });
        
        document.body.classList.remove('no-scroll');
        if (state.currentDevice !== 'desktop') {
            window.scrollTo(0, state.scrollPosition); // Restaura a posição de rolagem
        }
        resetActiveStates();
        
        state.activeModal = null;
        state.activeContent = null;
        state.modalLock = false;
        state.lastInteractionWasClick = false; // Reseta o estado da última interação
    }

    function resetActiveStates() {
        DOM.videoLinks.forEach(link => link.classList.remove('active'));
        DOM.textItems.forEach(item => item.classList.remove('active'));
    }

    // Configuração inicial e reconfiguração dos event listeners
    function setupEventListeners() {
        // Remove todos os listeners existentes para evitar duplicação ao reconfigurar
        DOM.videoLinks.forEach(link => {
            link.removeEventListener('click', handleClickVideo);
            link.removeEventListener('mouseenter', handleMouseEnterVideo);
            link.removeEventListener('mouseleave', handleMouseLeaveVideo);
        });
        DOM.textItems.forEach(item => {
            item.removeEventListener('click', handleClickText);
            item.removeEventListener('mouseenter', handleMouseEnterText);
            item.removeEventListener('mouseleave', handleMouseLeaveText);
        });

        // Adiciona listeners de clique para TODOS os dispositivos
        DOM.videoLinks.forEach(link => {
            link.addEventListener('click', handleClickVideo);
        });
        DOM.textItems.forEach(item => {
            item.addEventListener('click', handleClickText);
        });

        // Adiciona listeners de hover APENAS para desktop
        if (state.currentDevice === 'desktop') {
            DOM.videoLinks.forEach(link => {
                link.addEventListener('mouseenter', handleMouseEnterVideo);
                link.addEventListener('mouseleave', handleMouseLeaveVideo);
            });
            DOM.textItems.forEach(item => {
                item.addEventListener('mouseenter', handleMouseEnterText);
                item.addEventListener('mouseleave', handleMouseLeaveText); 
            });
        }
    }

    // Handlers de Evento Separados para maior clareza e remoção
    function handleClickVideo(e) {
        e.preventDefault();
        const videoGroup = this.closest('.grupo-tecnicas');
        const videoId = videoGroup.dataset.video;
        openModal('video', videoId, this, false); // isHover é false para cliques
    }

    function handleMouseEnterVideo() {
        // O hover só deve abrir o modal se NENHUM modal estiver bloqueado por clique
        if (state.modalLock && state.lastInteractionWasClick) {
            return;
        }
        const videoGroup = this.closest('.grupo-tecnicas');
        const videoId = videoGroup.dataset.video;
        openModal('video', videoId, this, true); // isHover é true para hover
    }

    function handleMouseLeaveVideo() {
        // Apenas feche se o modal ativo for o que foi aberto por este hover E não por clique
        // Verifica se o modal NÃO está travado por clique (state.modalLock é false)
        if (state.activeModal === 'video' && state.activeContent === this.closest('.grupo-tecnicas').dataset.video && !state.modalLock) {
            const targetJanela = document.getElementById(this.getAttribute('aria-controls'));
            // Verifique se a janela ainda tem a classe 'hover' (garante que não foi aberto por clique no meio tempo)
            if (targetJanela && targetJanela.classList.contains('hover')) {
                closeModal();
            }
        }
    }

    function handleClickText(e) {
        e.preventDefault();
        openModal('text', this.dataset.texto, this, false); // isHover é false para cliques
    }

    function handleMouseEnterText() {
        // O hover só deve abrir o modal se NENHUM modal estiver bloqueado por clique
        if (state.modalLock && state.lastInteractionWasClick) {
            return;
        }
        openModal('text', this.dataset.texto, this, true); // isHover é true para hover
    }

    function handleMouseLeaveText() {
        // Apenas feche se o modal ativo for o que foi aberto por este hover E não por clique
        // Verifica se o modal NÃO está travado por clique (state.modalLock é false)
        if (state.activeModal === 'text' && state.activeContent === this.dataset.texto && !state.modalLock) {
            const targetJanela = DOM.janelas.text;
             // Verifique se a janela ainda tem a classe 'hover'
            if (targetJanela && targetJanela.classList.contains('hover')) {
                closeModal();
            }
        }
    }

    // Fechar modal ao clicar fora (ou no botão X para mobile/tablet)
    document.addEventListener('click', function(e) {
        // Se não houver modal ativo, não faz nada
        if (!state.activeModal) return;

        const mobileModal = document.querySelector('.mobile-modal');
        const closeBtn = document.querySelector('.modal-close-btn');
        let clickedOnLink = false;

        // Verifica se o clique foi em um dos links que abrem os modais
        if (e.target.closest('.tecnica-link') || e.target.closest('.texto-destaque')) {
            clickedOnLink = true;
        }

        // Lógica para mobile/tablet: fecha se clicar fora do modal ou no botão fechar (já tratado no listener do botão)
        if (state.currentDevice !== 'desktop') {
            // Se clicou no botão de fechar, a função closeModal já foi chamada por ele.
            // Se clicou fora do modal E não em um link que abre modal
            if (mobileModal && !mobileModal.contains(e.target) && e.target !== closeBtn && !clickedOnLink) {
                closeModal();
            }
        } 
        // Lógica para desktop: fecha se o modal foi aberto por clique (modalLock true) e o clique foi fora do modal e não no link
        else {
            if (state.modalLock && state.lastInteractionWasClick) { // Se o modal está "travado" por um clique
                const targetJanela = Object.values(DOM.janelas).find(janela => janela.classList.contains('visible'));
                if (targetJanela && !targetJanela.contains(e.target) && !clickedOnLink) {
                    closeModal();
                }
            }
        }
    });

    // Fechar com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && state.activeModal) {
            closeModal();
        }
    });

    // Chamada inicial para configurar os listeners com base no dispositivo atual
    setupEventListeners();

});