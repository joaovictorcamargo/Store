class SoleneProduct {
  constructor() {
    this.container = document.querySelector('.solene-product');
    if (!this.container) return;

    this.mainButton = document.getElementById('SoleneMainButton');
    this.packshotImage = document.getElementById('SolenePackshotImage');
    this.activeVariantTitle = document.getElementById('ActiveVariantTitle');
    this.priceContainer = document.getElementById('SolenePrice');
    this.swatchesList = document.getElementById('VariantSwatchesList');
    this.btnPrev = document.getElementById('SwatchPrev');
    this.btnNext = document.getElementById('SwatchNext');
    this.swatches = document.querySelectorAll('.swatch-item');
    this.tabLinks = document.querySelectorAll('.tab-link');
    this.tabPanes = document.querySelectorAll('.tab-pane');

    this.stickyHeader = document.getElementById('SoleneStickyHeader');
    this.stickyThumb = document.getElementById('StickyThumb');
    this.stickyVariantTitle = document.getElementById('StickyVariantTitle');
    this.stickyPrice = document.getElementById('StickyPrice');

    this.qtyInput = document.getElementById('ProductQuantity');
    this.qtyMinus = document.getElementById('QtyMinus');
    this.qtyPlus = document.getElementById('QtyPlus');

    this.wishlistNotification = document.getElementById('WishlistNotification');
    this.wishlistClose = document.getElementById('WishlistNotificationClose');
    this.wishlistNotifyImg = document.getElementById('WishlistNotifyImage');
    this.wishlistNotifyTitle = document.getElementById('WishlistNotifyTitle');
    this.wishlistNotifyVariant = document.getElementById('WishlistNotifyVariant');

    this.galleryList = document.querySelector('.solene-product__gallery-list');
    this.galleryCounter = document.getElementById('SoleneGalleryCounter');

    this.swatchIndex = 0;
    this.swatchVisibleCount = 6;
    this.swatchStep = 60;

    this.init();
  }

  init() {
    const title = this.activeVariantTitle ? this.activeVariantTitle.textContent : '';
    
    // Coleta todos os termos de cores/variantes existentes para evitar conflitos
    this.allVariantTerms = new Set();
    this.swatches.forEach(swatch => {
      const cleanTitle = this.cleanString(swatch.dataset.variantTitle);
      cleanTitle.split(' ').forEach(term => {
        if (term.length > 2) this.allVariantTerms.add(term);
      });
    });

    this.initSwatchesCarousel();
    this.filterGalleryByColor(title, true);
    this.initTabs();
    this.initATC();
    this.initQuantity();
    this.initScrollHeader();
    this.initWishlistTriggers();

    // Sincroniza o carrossel com o item ativo inicialmente
    const activeSwatch = Array.from(this.swatches).find(s => s.classList.contains('is-active'));
    if (activeSwatch) this.scrollToVariant(activeSwatch);

    this.swatches.forEach(swatch => {
      swatch.addEventListener('click', (e) => {
        e.preventDefault();
        this.updateVariant(swatch);
      });
    });

    // Listener para o contador de galeria no mobile
    if (this.galleryList && this.galleryCounter) {
      this.galleryList.addEventListener('scroll', () => {
        this.updateGalleryCounter();
      });
    }
  }

  updateGalleryCounter() {
    if (!this.galleryCounter || !this.galleryList) return;
    const visibleItems = Array.from(this.galleryList.querySelectorAll('.solene-product__media-item'))
      .filter(item => item.style.display === 'block');
    
    if (visibleItems.length <= 1) {
      this.galleryCounter.style.display = 'none';
      return;
    }

    this.galleryCounter.style.display = window.innerWidth < 750 ? 'block' : 'none';
    
    const scrollLeft = this.galleryList.scrollLeft;
    const itemWidth = this.galleryList.offsetWidth;
    const currentIndex = Math.round(scrollLeft / itemWidth) + 1;
    
    this.galleryCounter.textContent = `${currentIndex} / ${visibleItems.length}`;
  }

  // Helper para limpar strings (remover acentos, pontuação e palavras ruído)
  cleanString(str) {
    if (!str) return '';
    return str.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .replace(/[^a-z0-9\s]/g, ' ') // Remove pontuação e ícones
      .replace(/\b(color|edition|leather|model|texturized|textured)\b/g, '') // Remove palavras ruído
      .replace(/\s+/g, ' ')
      .trim();
  }

  filterGalleryByColor(name, immediate = false) {
    const items = document.querySelectorAll('.solene-product__media-item');
    const container = document.querySelector('.solene-product__gallery-list');
    if (!items.length) return;

    const cleanTarget = this.cleanString(name);
    const targetTerms = cleanTarget.split(' ').filter(t => t.length > 0);
    
    if (!immediate) items.forEach(i => i.style.opacity = '0');

    setTimeout(() => {
      let matchCount = 0;

      items.forEach(i => {
        const alt = this.cleanString(i.dataset.colorAlt);
        const altTerms = alt.split(' ');

        // Regra 1: Todos os termos da variante alvo devem estar no Alt da foto
        const hasAllTargetTerms = targetTerms.every(t => alt.includes(t));

        // Regra 2: Não pode haver termos de OUTRAS variantes no Alt que não estejam na alvo
        // Isso impede que "Black" puxe uma foto de "Black Cherry"
        const hasExtraVariantTerms = altTerms.some(term => 
          this.allVariantTerms.has(term) && !targetTerms.includes(term)
        );

        const isMatch = hasAllTargetTerms && !hasExtraVariantTerms;

        if (isMatch) {
          i.style.display = 'block';
          matchCount++;
        } else {
          i.style.display = 'none';
        }
      });

      if (container) {
        container.style.display = matchCount > 0 ? 'block' : 'none';
        if (container.style.display === 'block') {
          container.scrollLeft = 0; // Reset scroll ao trocar de cor
          this.updateGalleryCounter();
        }
      }

      if (!immediate) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => items.forEach(i => {
          if (i.style.display === 'block') i.style.opacity = '1';
        }), 50);
      }
    }, immediate ? 0 : 300);
  }

  initQuantity() {
    if (!this.qtyInput) return;
    this.qtyMinus?.addEventListener('click', () => {
      let val = parseInt(this.qtyInput.value);
      if (val > 1) this.qtyInput.value = val - 1;
    });
    this.qtyPlus?.addEventListener('click', () => {
      let val = parseInt(this.qtyInput.value);
      this.qtyInput.value = val + 1;
    });
  }

  initScrollHeader() {
    if (!this.stickyHeader) return;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) {
        this.stickyHeader.classList.add('is-visible');
      } else {
        this.stickyHeader.classList.remove('is-visible');
      }
    });
  }

  initSwatchesCarousel() {
    if (!this.swatchesList || this.swatches.length <= this.swatchVisibleCount) return;
    /* Tablet e mobile: scroll nativo na lista; evita janela fixa maior que a coluna */
    if (window.innerWidth <= 1024) return;
    if (this.btnPrev) this.btnPrev.classList.add('is-visible');
    if (this.btnNext) this.btnNext.classList.add('is-visible');

    // Calcula o passo dinamicamente baseado no tamanho do swatch + gap
    const style = window.getComputedStyle(this.swatchesList);
    const gap = parseInt(style.gap) || 0;
    this.swatchStep = this.swatches[0].offsetWidth + gap;

    this.btnNext.addEventListener('click', () => {
      if (this.swatchIndex < this.swatches.length - this.swatchVisibleCount) {
        this.swatchIndex++;
        this.updateSwatchesTransform();
      }
    });

    this.btnPrev.addEventListener('click', () => {
      if (this.swatchIndex > 0) {
        this.swatchIndex--;
        this.updateSwatchesTransform();
      }
    });

    // Centralizar o carrossel se tiver poucos itens (opcional, mas bom pra layout)
    if (this.swatches.length <= this.swatchVisibleCount) {
      this.swatchesList.style.justifyContent = 'center';
    } else {
      this.swatchesList.style.justifyContent = 'flex-start';
    }
  }

  updateSwatchesTransform() {
    if (!this.swatchesList || isNaN(this.swatchStep)) return;
    this.swatchesList.style.transform = `translateX(-${this.swatchIndex * this.swatchStep}px)`;
  }

  scrollToVariant(swatch) {
    if (window.innerWidth <= 1024) {
      swatch.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      return;
    }

    const index = Array.from(this.swatches).indexOf(swatch);
    if (index === -1) return;

    // Se o item estiver depois da janela visível ou antes, ajusta o index
    if (index >= this.swatchIndex + this.swatchVisibleCount) {
      this.swatchIndex = Math.min(index, this.swatches.length - this.swatchVisibleCount);
    } else if (index < this.swatchIndex) {
      this.swatchIndex = index;
    }
    this.updateSwatchesTransform();
  }


  initTabs() {
    this.tabLinks.forEach(link => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('data-tab');
        this.tabLinks.forEach(l => l.classList.remove('is-active'));
        this.tabPanes.forEach(p => p.classList.remove('is-active'));
        link.classList.add('is-active');
        const target = document.getElementById('Tab' + id.charAt(0).toUpperCase() + id.slice(1));
        if (target) target.classList.add('is-active');
      });
    });
  }

  initATC() {
    if (!this.mainButton) return;

    const handleAdd = async () => {
      const id = document.getElementById('ProductVariantId').value;
      const qty = this.qtyInput ? this.qtyInput.value : 1;
      const originalText = this.mainButton.textContent;
      this.mainButton.textContent = 'ADDING...';

      try {
        const res = await fetch('/cart/add.js', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ items: [{ id: id, quantity: qty }] })
        });

        const cartData = await res.json();

        if (res.ok) {
          this.mainButton.textContent = 'ADDED!';

          document.dispatchEvent(new CustomEvent('cart:update', {
            bubbles: true,
            detail: {
              data: {
                itemCount: qty,
                source: 'product-form-component'
              },
              resource: {
                item_count: cartData.item_count
              }
            }
          }));

          const drawerComponent = document.querySelector('cart-drawer-component');
          if (drawerComponent && drawerComponent.open) {
            drawerComponent.open();
          } else {
            const drawer = document.querySelector('cart-drawer') || document.querySelector('.cart-drawer') || document.querySelector('#CartDrawer');
            if (drawer) {
              if (typeof drawer.open === 'function') drawer.open();
              else drawer.setAttribute('open', '');
            }
          }

          document.dispatchEvent(new CustomEvent('cart:refresh', { bubbles: true }));

          setTimeout(() => {
            this.mainButton.textContent = originalText;
          }, 2000);
        } else {
          throw new Error(cartData.description || 'Erro ao adicionar');
        }
      } catch (e) {
        console.error('Atelier Sync Error:', e);
        this.mainButton.textContent = 'ERROR';
        setTimeout(() => {
          this.mainButton.textContent = originalText;
        }, 2000);
      }

    };

    this.mainButton.addEventListener('click', (e) => {
      e.preventDefault();
      handleAdd();
    });
  }

  updateVariant(swatch) {
    this.swatches.forEach(s => s.classList.remove('is-active'));
    swatch.classList.add('is-active');
    this.scrollToVariant(swatch);

    const id = swatch.dataset.variantId;
    const title = swatch.dataset.variantTitle;
    const price = swatch.dataset.variantPrice;
    const img = swatch.dataset.variantImage;

    if (this.activeVariantTitle) this.activeVariantTitle.textContent = title;
    if (this.priceContainer) this.priceContainer.textContent = price;
    if (this.packshotImage) this.packshotImage.src = img;
    if (document.getElementById('ProductVariantId')) document.getElementById('ProductVariantId').value = id;

    if (this.stickyThumb) this.stickyThumb.src = img;
    if (this.stickyVariantTitle) this.stickyVariantTitle.textContent = title;
    if (this.stickyPrice) this.stickyPrice.textContent = price;

    const wishlistPrice = swatch.dataset.variantPriceWishlist;
    this.container.querySelectorAll('.solene-wishlist-wrapper').forEach(wrapper => {
      const oldBtn = wrapper.querySelector('xb-wishlist-button');
      if (oldBtn) {
        const newBtn = oldBtn.cloneNode(true);
        newBtn.setAttribute('xb-variant-id', id);
        if (wishlistPrice) newBtn.setAttribute('xb-price', wishlistPrice);
        wrapper.innerHTML = '';
        wrapper.appendChild(newBtn);
      }
    });

    this.filterGalleryByColor(title);
  }

  initWishlistTriggers() {
    const checkIsAdded = (el) => {
      // Detecção robusta do estado "Adicionado":
      // 1. Classe __remove-style (indica que o item está na lista e o botão serve para remover)
      // 2. Presença de elemento interno com essa classe
      // 3. Atributo 'added' ou classe 'is-active' como fallbacks
      return el.classList.contains('xb-wishlist-button__remove-style') || 
             el.querySelector('.xb-wishlist-button__remove-style') !== null ||
             el.classList.contains('is-active') ||
             el.getAttribute('added') === 'true';
    };

    // Usamos fase de captura (true) para interceptar o clique antes de qualquer bloqueio
    this.container.addEventListener('click', (e) => {
      const btn = e.target.closest('xb-wishlist-button');
      if (!btn) return;

      const wasAdded = checkIsAdded(btn);
      let notified = false;

      // Criamos um observador para detectar o momento exato da mudança
      const observer = new MutationObserver(() => {
        const isCurrentlyAdded = checkIsAdded(btn);
        
        // Se o estado mudou em relação ao inicial
        if (isCurrentlyAdded !== wasAdded && !notified) {
          notified = true;
          this.showWishlistNotification(isCurrentlyAdded ? 'added' : 'removed');
          observer.disconnect();
        }
      });

      // Observamos mudanças de atributos e elementos internos
      observer.observe(btn, { 
        attributes: true, 
        childList: true, 
        subtree: true,
        attributeFilter: ['class', 'added', 'xb-count']
      });

      // Fallback de segurança: se o app não mudar as classes em 1.5s, 
      // mostramos o estado atual (ou assumimos o inverso se nada mudou)
      setTimeout(() => {
        if (!notified) {
          observer.disconnect();
          const isCurrentlyAdded = checkIsAdded(btn);
          // Se mesmo assim não mudou, forçamos o inverso do original como melhor tentativa
          const finalState = isCurrentlyAdded !== wasAdded ? isCurrentlyAdded : !wasAdded;
          this.showWishlistNotification(finalState ? 'added' : 'removed');
        }
      }, 1500);
    }, true);

    if (this.wishlistClose) {
      this.wishlistClose.addEventListener('click', () => {
        this.wishlistNotification?.classList.remove('is-visible');
      });
    }
  }

  showWishlistNotification(type = 'added') {
    if (!this.wishlistNotification) return;

    // Atualiza texto baseado no tipo
    const msgEl = document.getElementById('WishlistNotifyMessage');
    if (msgEl) {
      msgEl.textContent = type === 'added' ? 'ADDED TO WISHLIST' : 'REMOVED FROM WISHLIST';
    }

    // Pegar dados atuais
    const title = document.querySelector('.solene-product__title')?.textContent || '';
    const variant = this.activeVariantTitle ? this.activeVariantTitle.textContent : '';
    const img = this.packshotImage ? this.packshotImage.src : '';

    if (this.wishlistNotifyTitle) this.wishlistNotifyTitle.textContent = title;
    if (this.wishlistNotifyVariant) this.wishlistNotifyVariant.textContent = variant;
    if (this.wishlistNotifyImg) this.wishlistNotifyImg.src = img;

    this.wishlistNotification.classList.add('is-visible');

    // Mudar borda ou leve detalhe para 'removed' se quiser (opcional)
    if (type === 'removed') {
      this.wishlistNotification.style.borderTop = '2px solid #ff4d4d';
    } else {
      this.wishlistNotification.style.borderTop = 'none';
    }

    // Auto close após 5 segundos
    if (this.wishlistTimer) clearTimeout(this.wishlistTimer);
    this.wishlistTimer = setTimeout(() => {
      this.wishlistNotification.classList.remove('is-visible');
    }, 5000);
  }
}

document.addEventListener('DOMContentLoaded', () => { new SoleneProduct(); });
