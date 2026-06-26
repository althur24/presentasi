/**
 * EDZO × Future Ready Indonesia — Presentation Engine
 * Navigation, animations, and interactivity
 */

(function () {
  'use strict';

  // === State ===
  const state = {
    currentSlide: 0,
    totalSlides: 0,
    isAnimating: false,
    touchStartX: 0,
    touchStartY: 0,
  };

  // === DOM Elements ===
  const slides = document.querySelectorAll('.slide');

  state.totalSlides = slides.length;

  // === Slide Navigation ===
  function goToSlide(index, direction = 'next') {
    if (state.isAnimating || index < 0 || index >= state.totalSlides || index === state.currentSlide) return;

    state.isAnimating = true;

    const currentSlideEl = slides[state.currentSlide];
    const nextSlideEl = slides[index];

    // Remove active class and add exit direction
    currentSlideEl.classList.remove('active');
    if (direction === 'next') {
      currentSlideEl.classList.add('exit-left');
    } else {
      currentSlideEl.style.transform = 'translateX(40px)';
      currentSlideEl.style.opacity = '0';
    }

    // Prepare next slide entrance
    if (direction === 'next') {
      nextSlideEl.style.transform = 'translateX(40px)';
    } else {
      nextSlideEl.style.transform = 'translateX(-40px)';
    }

    // Force reflow
    void nextSlideEl.offsetWidth;

    // Activate next slide
    nextSlideEl.classList.add('active');
    nextSlideEl.style.transform = '';

    // Update state
    state.currentSlide = index;
    updateUI();

    // Trigger animations for new slide
    triggerSlideAnimations(nextSlideEl);

    // Cleanup after transition
    setTimeout(() => {
      currentSlideEl.classList.remove('exit-left');
      currentSlideEl.style.transform = '';
      currentSlideEl.style.opacity = '';
      state.isAnimating = false;
    }, 350);
  }

  function nextSlide() {
    goToSlide(state.currentSlide + 1, 'next');
  }

  function prevSlide() {
    goToSlide(state.currentSlide - 1, 'prev');
  }

  // === UI Updates ===
  function updateUI() {
    // No UI elements to update anymore
  }

  // === Slide Animations ===
  function triggerSlideAnimations(slideEl) {
    // Animated number counter
    const counterEl = slideEl.querySelector('[data-count]');
    if (counterEl) {
      animateCounter(counterEl);
    }
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1500;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // === Keyboard Navigation ===
  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0, 'prev');
        break;
      case 'End':
        e.preventDefault();
        goToSlide(state.totalSlides - 1, 'next');
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;
      case 'Escape':
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        break;
    }
  });

  // === Touch / Swipe Navigation ===
  document.addEventListener('touchstart', (e) => {
    state.touchStartX = e.changedTouches[0].screenX;
    state.touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;

    const diffX = state.touchStartX - touchEndX;
    const diffY = state.touchStartY - touchEndY;

    // Only trigger if horizontal swipe is dominant and significant
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        nextSlide(); // Swipe left = next
      } else {
        prevSlide(); // Swipe right = prev
      }
    }
  }, { passive: true });

  // === Fullscreen ===
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  }

  // === Click to Advance and Fullscreen ===
  document.querySelector('.presentation').addEventListener('click', (e) => {
    // Don't trigger on link clicks
    if (e.target.closest('a')) return;

    // Trigger fullscreen if not already
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }

    // Click on right half = next, left half = prev
    const clickX = e.clientX;
    const windowWidth = window.innerWidth;

    if (clickX > windowWidth * 0.7) {
      nextSlide();
    } else if (clickX < windowWidth * 0.3) {
      prevSlide();
    }
  });

  // === Scale Presentation ===
  function scalePresentation() {
    const presentation = document.querySelector('.presentation');
    if (!presentation) return;
    
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    
    // Target dimensions based on CSS
    const targetWidth = 1440;
    const targetHeight = 810;
    
    // Calculate scale to fit
    const scale = Math.min(windowWidth / targetWidth, windowHeight / targetHeight);
    
    presentation.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  window.addEventListener('resize', scalePresentation);

  // === Initialize ===
  function init() {
    // Ensure first slide is active
    slides.forEach((slide, i) => {
      if (i === 0) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    updateUI();
    scalePresentation();

    // Trigger initial slide animations
    triggerSlideAnimations(slides[0]);

    // Add subtle entrance animation on load
    document.body.style.opacity = '0';
    requestAnimationFrame(() => {
      document.body.style.transition = 'opacity 0.5s ease';
      document.body.style.opacity = '1';
    });
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
